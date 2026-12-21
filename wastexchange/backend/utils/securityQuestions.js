/**
 * Predefined list of Security Questions for ResourceX User Password Recovery
 */
const PREDEFINED_SECURITY_QUESTIONS = [
  {
    id: 'school_name',
    text: 'What was the name of your first school?'
  },
  {
    id: 'childhood_friend',
    text: 'What was the name of your childhood best friend?'
  },
  {
    id: 'favorite_teacher',
    text: 'What is the name of your favorite teacher?'
  },
  {
    id: 'first_pet',
    text: 'What was the name of your first pet?'
  },
  {
    id: 'birth_city',
    text: 'What is the name of the city where you were born?'
  },
  {
    id: 'childhood_nickname',
    text: 'What was your childhood nickname?'
  },
  {
    id: 'childhood_food',
    text: 'What is your favorite childhood food?'
  }
];

const normalizeAnswer = (answer) => {
  if (!answer || typeof answer !== 'string') return '';
  return answer.trim().toLowerCase().replace(/\s+/g, ' ');
};

const getQuestionById = (id) => {
  return PREDEFINED_SECURITY_QUESTIONS.find(q => q.id === id);
};

module.exports = {
  PREDEFINED_SECURITY_QUESTIONS,
  normalizeAnswer,
  getQuestionById
};
