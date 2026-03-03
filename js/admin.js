const token = localStorage.getItem('token');

document.addEventListener('DOMContentLoaded', () => {
  loadStats();
  loadUsers();
  loadOpportunitiesAdmin();
});

async function loadStats() {
  const response = await fetch(`${API_URL}/admin/stats`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const stats = await response.json();
  const row = document.getElementById('statsRow');
  row.innerHTML = `
    <div class="col-md-3">
      <div class="card shadow-sm border-0 bg-primary text-white text-center p-3">
        <h6 class="text-uppercase mb-2">Total Users</h6>
        <h3 class="fw-bold mb-0">${stats.usersCount}</h3>
      </div>
    </div>
    <div class="col-md-3">
      <div class="card shadow-sm border-0 bg-success text-white text-center p-3">
        <h6 class="text-uppercase mb-2">Students</h6>
        <h3 class="fw-bold mb-0">${stats.studentsCount}</h3>
      </div>
    </div>
    <div class="col-md-3">
      <div class="card shadow-sm border-0 bg-info text-white text-center p-3">
        <h6 class="text-uppercase mb-2">Companies</h6>
        <h3 class="fw-bold mb-0">${stats.companiesCount}</h3>
      </div>
    </div>
    <div class="col-md-3">
      <div class="card shadow-sm border-0 bg-warning text-white text-center p-3">
        <h6 class="text-uppercase mb-2">Opportunities</h6>
        <h3 class="fw-bold mb-0">${stats.opportunitiesCount}</h3>
      </div>
    </div>
  `;
}

async function loadUsers() {
  const response = await fetch(`${API_URL}/admin/users`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const users = await response.json();
  const list = document.getElementById('userList');
  list.innerHTML = users.map(user => `
    <tr>
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td><span class="badge bg-secondary">${user.role}</span></td>
      <td>
        ${user.role !== 'Admin' ? `<button class="btn btn-danger btn-sm" onclick="deleteUser('${user._id}')">Delete</button>` : 'System'}
      </td>
    </tr>
  `).join('');
}

async function loadOpportunitiesAdmin() {
  const response = await fetch(`${API_URL}/opportunities`);
  const opportunities = await response.json();
  const list = document.getElementById('opportunityListAdmin');
  list.innerHTML = opportunities.map(opp => `
    <tr>
      <td>${opp.title}</td>
      <td>${opp.companyName}</td>
      <td><span class="badge bg-${opp.status === 'Open' ? 'success' : 'secondary'}">${opp.status}</span></td>
      <td>
        <button class="btn btn-danger btn-sm" onclick="deleteOpportunityAdmin('${opp._id}')">Delete</button>
      </td>
    </tr>
  `).join('');
}

async function deleteUser(id) {
  if (!confirm('Are you sure?')) return;
  const response = await fetch(`${API_URL}/admin/users/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (response.ok) {
    loadStats();
    loadUsers();
  }
}

async function deleteOpportunityAdmin(id) {
  if (!confirm('Are you sure?')) return;
  const response = await fetch(`${API_URL}/opportunities/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (response.ok) {
    loadStats();
    loadOpportunitiesAdmin();
  }
}
