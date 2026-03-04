import { useLocation } from "wouter";
import { useState } from "react";
import { FeedbackInterface } from "@/components/writing-practice/feedback-interface";

export default function FeedbackImprove() {
  const [location] = useLocation();
  
  // Mock data to match Task 2 Feedback exact state
  const mockEssayContent = `In contemporary society, technology has become an integral part of our daily lives. However, people hold divergent opinions about its impact on interpersonal communication. While some argue that technology enhances our social connectivity, others contend that it diminishes meaningful human interaction. This essay will examine both perspectives before presenting my personal viewpoint.

On the one hand, technology has revolutionized the way people connect and communicate. Through social media platforms such as Facebook and Instagram, individuals can maintain relationships with friends across geographical boundaries effortlessly. Furthermore, these digital tools enable users to share life updates through photographs and status updates, fostering a sense of ongoing connection. Additionally, online platforms provide invaluable opportunities for introverted individuals or those with limited social circles to forge new friendships in virtual communities.

On the other hand, critics argue that technology has paradoxically contributed to social isolation. They observe that excessive screen time has replaced face-to-face interaction, particularly among younger generations. A common scene in restaurants, for instance, depicts family members engrossed in their smartphones rather than engaging in conversation with one another. This phenomenon undermines the quality of personal relationships, as authentic communication requires physical presence and emotional engagement.

In conclusion, technology exerts both positive and negative influences on human communication patterns. I firmly believe that we should adopt a balanced approach, utilizing technology as a tool to supplement rather than substitute genuine human connection. By exercising moderation and mindfulness in our digital consumption, we can harness technology's benefits while preserving the irreplaceable value of face-to-face interaction.`;

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <FeedbackInterface
        essayContent={mockEssayContent}
        onTryAgain={() => window.location.href = "/writing-task-2"}
        onNextPractice={() => window.location.href = "/writing-practice"}
        context="writing-practice"
        taskType="task2"
        currentConfig={{
          question: "Some people think that technology has made the world a better place to live. Others, however, believe that it has caused more problems than it has solved. Discuss both views and give your opinion.",
          questionType: "Discussion",
          bandLevel: "7.5",
          timeLimit: "40:00"
        }}
      />
    </div>
  );
}
