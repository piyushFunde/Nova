package com.chatbot.chat;

import com.chatbot.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/conversations")
public class ConversationController {
    private final ConversationRepository conversations;
    private final MessageRepository messages;
    private final UserRepository users;
    private final ChatService chatService;

    public ConversationController(
            ConversationRepository conversations,
            MessageRepository messages,
            UserRepository users,
            ChatService chatService) {
        this.conversations = conversations;
        this.messages = messages;
        this.users = users;
        this.chatService = chatService;
    }

    @GetMapping
    public List<ConversationResponse> list(Authentication authentication) {
        return conversations.findAllByUserEmailOrderByUpdatedAtDesc(authentication.getName()).stream()
                .map(ConversationResponse::from)
                .toList();
    }

    @PostMapping
    public ConversationResponse create(Authentication authentication) {
        var user = users.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        return ConversationResponse.from(conversations.save(new Conversation(user, "New conversation")));
    }

    @GetMapping("/{id}/messages")
    @Transactional(readOnly = true)
    public List<MessageResponse> messages(@PathVariable UUID id, Authentication authentication) {
        requireConversation(id, authentication.getName());
        return messages.findAllByConversationIdOrderByCreatedAtAsc(id).stream()
                .map(MessageResponse::from)
                .toList();
    }

    @PostMapping("/{id}/messages")
    public ChatResponse send(
            @PathVariable UUID id,
            @Valid @RequestBody ChatRequest request,
            Authentication authentication) {
        return chatService.send(id, authentication.getName(), request.content());
    }

    @PatchMapping("/{id}")
    @Transactional
    public ConversationResponse rename(
            @PathVariable UUID id,
            @Valid @RequestBody RenameConversationRequest request,
            Authentication authentication) {
        Conversation conversation = requireConversation(id, authentication.getName());
        conversation.updateTitle(request.title().trim());
        return ConversationResponse.from(conversations.save(conversation));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void delete(@PathVariable UUID id, Authentication authentication) {
        Conversation conversation = requireConversation(id, authentication.getName());
        messages.deleteAllByConversationId(id);
        conversations.delete(conversation);
    }

    private Conversation requireConversation(UUID id, String email) {
        return conversations.findByIdAndUserEmail(id, email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Conversation not found"));
    }

    public record ConversationResponse(UUID id, String title, java.time.Instant updatedAt) {
        static ConversationResponse from(Conversation conversation) {
            return new ConversationResponse(conversation.getId(), conversation.getTitle(), conversation.getUpdatedAt());
        }
    }

    public record MessageResponse(UUID id, String role, String content, java.time.Instant createdAt) {
        static MessageResponse from(Message message) {
            return new MessageResponse(message.getId(), message.getRole(), message.getContent(), message.getCreatedAt());
        }
    }

    public record ChatRequest(@NotBlank @Size(max = 8000) String content) {
    }

    public record RenameConversationRequest(@NotBlank @Size(max = 120) String title) {
    }

    public record ChatResponse(MessageResponse userMessage, MessageResponse assistantMessage) {
    }
}
