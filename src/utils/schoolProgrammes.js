const early = ['Language and literacy', 'Numeracy', 'Life skills', 'Creative activities'];
const senior = ['English Home Language', 'First Additional Language', 'Mathematics', 'Natural Sciences', 'Social Sciences', 'Technology', 'Economic and Management Sciences', 'Life Orientation', 'Digital literacy'];
const science = ['Home Language', 'First Additional Language', 'Mathematics', 'Physical Sciences', 'Life Sciences', 'Life Orientation', 'Geography', 'History', 'Computer Applications Technology (CAT)'];
const commerce = ['Home Language', 'First Additional Language', 'Mathematical Literacy', 'Economics', 'Business Studies', 'Life Orientation', 'Accounting', 'Geography', 'Computer Applications Technology (CAT)'];
export const schoolProgrammes = [
  { slug: 'grade-r-3', name: 'Grades R–3', phase: 'Foundation phase', description: 'Early learning through language, numeracy and life skills.', subjects: early, price: 1200, availability: 'not-confirmed' },
  { slug: 'grade-4-6', name: 'Grades 4–6', phase: 'Intermediate phase', description: 'A broader foundation in languages, mathematics, sciences and life skills.', subjects: ['Home Language', 'First Additional Language', 'Mathematics', 'Natural Sciences and Technology', 'Social Sciences', 'Life Skills'], price: 1400, availability: 'not-confirmed' },
  { slug: 'grade-7-9', name: 'Grades 7–9', phase: 'Senior phase', description: 'Build the foundations for subject choices in the senior grades.', subjects: senior, price: 1600, availability: 'partial' },
  { slug: 'grade-10', name: 'Grade 10', phase: 'FET phase', description: 'Explore science and commerce subject pathways.', subjects: science, commercial: commerce, price: 1800, grade: 'Grade 10', availability: 'existing' },
  { slug: 'grade-11', name: 'Grade 11', phase: 'FET phase', description: 'Develop knowledge and skills for the final school year.', subjects: science, commercial: commerce, price: 2000, grade: 'Grade 11', availability: 'existing' },
  { slug: 'grade-12', name: 'Grade 12', phase: 'FET phase', description: 'Prepare for matric and the next step after school.', subjects: science, commercial: commerce, price: 2200, grade: 'Grade 12', availability: 'existing' },
];
export const rewriteProgrammes = [
  { slug: 'matric-rewrite-nsc', name: 'Matric rewrite: NSC', phase: 'Rewrite / upgrade', description: 'An example pathway for learners looking to rewrite or upgrade National Senior Certificate subjects.', subjects: [...science, ...commerce.filter(x => !science.includes(x))], price: 1100, availability: 'not-confirmed' },
  { slug: 'matric-rewrite-asc', name: 'Adult matric: ASC', phase: 'Rewrite / upgrade', description: 'An example Amended Senior Certificate pathway for eligible adult learners.', subjects: [...science, ...commerce.filter(x => !science.includes(x))], price: 700, availability: 'not-confirmed' },
];
