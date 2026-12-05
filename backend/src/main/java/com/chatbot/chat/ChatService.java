package com.chatbot.chat;

import com.chatbot.chat.ConversationController.ChatResponse;
import com.chatbot.chat.ConversationController.MessageResponse;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ChatService {
    private static final Logger log = LoggerFactory.getLogger(ChatService.class);
    private final ConversationRepository conversations;
    private final MessageRepository messages;
    private final RestClient restClient;
    private final String apiKey;
    private final String model;

    public ChatService(
            ConversationRepository conversations,
            MessageRepository messages,
            RestClient.Builder restClientBuilder,
            @Value("${app.openai.base-url}") String baseUrl,
            @Value("${app.openai.api-key}") String apiKey,
            @Value("${app.openai.model}") String model) {
        this.conversations = conversations;
        this.messages = messages;
        String normalizedBaseUrl = baseUrl == null || baseUrl.isBlank()
                ? "https://api.openai.com/v1"
                : baseUrl.trim().replaceAll("/+$", "");
        this.restClient = restClientBuilder.baseUrl(normalizedBaseUrl).build();
        this.apiKey = apiKey == null ? "" : apiKey.trim().replaceAll("^[\"']|[\"']$", "");
        this.model = model == null || model.isBlank() ? "gpt-4o-mini" : model.trim();
    }

    @Transactional
    public ChatResponse send(UUID conversationId, String email, String content) {
        Conversation conversation = conversations.findByIdAndUserEmail(conversationId, email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Conversation not found"));
        if (apiKey.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "AI is not configured. Set OPENAI_API_KEY in the backend environment.");
        }

        Message userMessage = messages.save(new Message(conversation, "user", content.trim()));
        if (conversation.getTitle().equals("New conversation")) {
            conversation.updateTitle(content.trim().replaceAll("\\s+", " "));
            if (conversation.getTitle().length() > 60) {
                conversation.updateTitle(conversation.getTitle().substring(0, 57) + "...");
            }
        } else {
            conversation.touch();
        }
        conversations.save(conversation);

        List<Map<String, String>> history = new ArrayList<>();
        history.add(Map.of("role", "system", "content", "You are a helpful, concise AI assistant."));
        List<Message> recentMessages = messages.findTop12ByConversationIdOrderByCreatedAtDesc(conversationId);
        Collections.reverse(recentMessages);
        recentMessages.forEach(message -> history.add(Map.of("role", message.getRole(), "content", message.getContent())));

        String answer;
        try {
            OpenAiResponse response = restClient.post()
                    .uri("/chat/completions")
                    .header("Authorization", "Bearer " + apiKey)
                    .body(Map.of("model", model, "messages", history, "temperature", 0.7))
                    .retrieve()
                    .body(OpenAiResponse.class);
            if (response == null || response.choices() == null || response.choices().isEmpty()
                    || response.choices().get(0).message() == null
                    || response.choices().get(0).message().content() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI provider returned an empty response");
            }
            answer = response.choices().get(0).message().content().trim();
        } catch (RestClientResponseException exception) {
            log.warn("OpenAI API error: status={} body={}", exception.getStatusCode(), exception.getResponseBodyAsString());
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "AI provider request failed (" + exception.getStatusCode().value() + "): " + exception.getStatusText());
        }

        Message assistantMessage = messages.save(new Message(conversation, "assistant", answer));
        return new ChatResponse(MessageResponse.from(userMessage), MessageResponse.from(assistantMessage));
    }

    private record OpenAiResponse(List<Choice> choices) {
    }

    private record Choice(OpenAiMessage message) {
    }

    private record OpenAiMessage(String content) {
    }
}
