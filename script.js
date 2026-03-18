// Load students from localStorage or start with empty array
let students = JSON.parse(localStorage.getItem('students')) || [];

// Save to localStorage
const saveToStorage = () => {
  localStorage.setItem('students', JSON.stringify(students));
};

// Calculate grade based on percentage
const getGrade = (percentage) => {
  if (percentage >= 90) return 'A';
  if (percentage >= 75) return 'B';
  if (percentage >= 60) return 'C';
  if (percentage >= 40) return 'D';
  return 'F';
};

// Show message
const showMsg = (text, type) => {
  const msg = document.getElementById('formMsg');
  msg.textContent = text;
  msg.className = `msg ${type}`;
  msg.style.display = 'block';
  setTimeout(() => { msg.style.display = 'none'; }, 3000);
};

// Add student
const addStudent = () => {
  const name = document.getElementById('studentName').value.trim();
  const rollNo = document.getElementById('rollNo').value.trim();
  const math = parseInt(document.getElementById('math').value);
  const science = parseInt(document.getElementById('science').value);
  const english = parseInt(document.getElementById('english').value);
  const computer = parseInt(document.getElementById('computer').value);

  // Basic validation
  if (!name || !rollNo) {
    showMsg('Please enter student name and roll number.', 'error');
    return;
  }

  if ([math, science, english, computer].some(m => isNaN(m) || m < 0 || m > 100)) {
    showMsg('Please enter valid marks (0-100) for all subjects.', 'error');
    return;
  }

  // Check duplicate roll number
  const isDuplicate = students.find(s => s.rollNo === rollNo);
  if (isDuplicate) {
    showMsg(`Roll number ${rollNo} already exists.`, 'error');
    return;
  }

  const total = math + science + english + computer;
  const percentage = (total / 400) * 100;
  const grade = getGrade(percentage);

  const newStudent = { name, rollNo, math, science, english, computer, total, percentage: percentage.toFixed(2), grade };

  students = [...students, newStudent];
  saveToStorage();
  renderTable(students);
  updateSummary();
  clearForm();
  showMsg(`Student "${name}" added successfully!`, 'success');
};

// Delete student
const deleteStudent = (rollNo) => {
  if (!confirm('Are you sure you want to delete this record?')) return;
  students = students.filter(s => s.rollNo !== rollNo);
  saveToStorage();
  renderTable(students);
  updateSummary();
};

// Clear form inputs
const clearForm = () => {
  ['studentName', 'rollNo', 'math', 'science', 'english', 'computer'].forEach(id => {
    document.getElementById(id).value = '';
  });
};

// Search students
const searchStudents = () => {
  const query = document.getElementById('searchInput').value.toLowerCase();
  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(query) || s.rollNo.toLowerCase().includes(query)
  );
  renderTable(filtered);
};

// Render table rows
const renderTable = (data) => {
  const tbody = document.getElementById('studentTable');

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" class="no-data">No records found.</td></tr>`;
    return;
  }

  tbody.innerHTML = data.map(({ rollNo, name, math, science, english, computer, total, percentage, grade }) => `
    <tr>
      <td>${rollNo}</td>
      <td>${name}</td>
      <td>${math}</td>
      <td>${science}</td>
      <td>${english}</td>
      <td>${computer}</td>
      <td>${total}</td>
      <td>${percentage}%</td>
      <td class="grade-${grade}">${grade}</td>
      <td><button class="btn-delete" onclick="deleteStudent('${rollNo}')">Delete</button></td>
    </tr>
  `).join('');
};

// Update summary cards
const updateSummary = () => {
  const total = students.length;
  const passed = students.filter(s => s.grade !== 'F').length;
  const failed = total - passed;
  const avg = total > 0
    ? (students.reduce((sum, s) => sum + parseFloat(s.percentage), 0) / total).toFixed(1)
    : 0;

  document.getElementById('totalStudents').textContent = total;
  document.getElementById('totalPassed').textContent = passed;
  document.getElementById('totalFailed').textContent = failed;
  document.getElementById('classAvg').textContent = `${avg}%`;
};

// Initial render on page load
renderTable(students);
updateSummary();
