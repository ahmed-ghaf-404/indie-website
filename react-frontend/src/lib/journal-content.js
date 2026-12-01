const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function formatPostDate(date) {
  const [year, month, day] = date.split("-");
  return `${monthNames[Number(month) - 1]} ${Number(day)}, ${year}`;
}

export function groupPostsByMonth(posts) {
  const years = [];
  for (const post of [...posts].sort(
    (a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug),
  )) {
    const [year, month] = post.date.split("-");
    let yearGroup = years.find((group) => group.year === year);
    if (!yearGroup) {
      yearGroup = { year, months: [] };
      years.push(yearGroup);
    }
    let monthGroup = yearGroup.months.find((group) => group.month === month);
    if (!monthGroup) {
      monthGroup = { month, label: monthNames[Number(month) - 1], posts: [] };
      yearGroup.months.push(monthGroup);
    }
    monthGroup.posts.push(post);
  }
  return years;
}
