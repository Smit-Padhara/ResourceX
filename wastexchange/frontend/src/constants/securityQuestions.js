export const PREDEFINED_SECURITY_QUESTIONS = [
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

export const getQuestionTextById = (id) => {
  const match = PREDEFINED_SECURITY_QUESTIONS.find(q => q.id === id);
  return match ? match.text : id;
};
