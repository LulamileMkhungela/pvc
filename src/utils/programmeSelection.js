export const programmeCourses = {
  'Business Studies': ['Management Assistant (N4–N6)', 'Financial Management (N4–N6)', 'Public Management (N4–N6)', 'Public Relations (N4–N6)', 'Business Management (N4–N6)', 'Human Resource Management (N4–N6)'],
  'Engineering Studies': ['Electrical Engineering (N4–N6)', 'Mechanical Engineering (N4–N6)'],
  'IT / Online': ['Cisco IT / Networking (Online)'],
};
const categoryIds = { business: 'Business Studies', engineering: 'Engineering Studies', it: 'IT / Online' };
export function applicationLink(category, name) {
  const title = categoryIds[category] || category;
  const courses = programmeCourses[title];
  if (!courses) return '/contact';
  const course = courses.find(item => item === name || item.replace(' (N4–N6)', '') === name);
  const query = new URLSearchParams({ category: title });
  if (course) query.set('course', course);
  return `/apply/college?${query}`;
}
export function selectionFromSearch(search) {
  const params = new URLSearchParams(search);
  const category = params.get('category');
  const courses = Object.hasOwn(programmeCourses, category) ? programmeCourses[category] : null;
  if (!courses) return { programmeCategory: '', course: '' };
  const requested = params.get('course');
  return { programmeCategory: category, course: courses.includes(requested) ? requested : '' };
}
