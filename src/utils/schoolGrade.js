export const schoolGrades = ['Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
export function gradeFromSearch(search) {
  const grade = new URLSearchParams(search).get('grade');
  return schoolGrades.includes(grade) ? grade : '';
}
