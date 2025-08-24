export function getBotResponse(message) {
  const lowerMsg = message.toLowerCase();
  if (lowerMsg.includes('admission')) {
    return 'You can apply for admission online at our university website. Visit the Admissions section for details.';
  }
  if (lowerMsg.includes('fee') || lowerMsg.includes('fees')) {
    return 'The fee structure is available on our website. Please visit the fees section.';
  }
  if (lowerMsg.includes('course') || lowerMsg.includes('program')) {
    return 'We offer various programs including BS Computer Science, BBA, and more.';
  }
  if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('salam')) {
    return 'Hello! How can I help you today?';
  }
  if (lowerMsg.includes('thanks') || lowerMsg.includes('shukriya')) {
    return 'You’re welcome! If you have more questions, just ask.';
  }
  return "Sorry, I don't understand. Please ask something else or try in English/Roman Urdu!";
}