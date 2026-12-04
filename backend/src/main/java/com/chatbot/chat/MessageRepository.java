package com.chatbot.chat;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MessageRepository extends JpaRepository<Message, UUID> {
    List<Message> findAllByConversationIdOrderByCreatedAtAsc(UUID conversationId);
    List<Message> findTop12ByConversationIdOrderByCreatedAtDesc(UUID conversationId);
    void deleteAllByConversationId(UUID conversationId);
}
