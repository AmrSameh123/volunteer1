const studentId = JSON.parse(localStorage.getItem('user'))?.id;
const token = localStorage.getItem('token');

document.addEventListener('DOMContentLoaded', () => {
  loadProfile();
  loadOpportunities();
  loadApplications();
  loadRecommendations();
  loadCertificates();

  document.getElementById('profileForm').addEventListener('submit', updateProfile);
});

async function loadProfile() {
  const response = await fetch(`${API_URL}/auth/me`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const user = await response.json();
  document.getElementById('profileName').value = user.name;
  document.getElementById('profileSkills').value = user.skills?.join(', ') || '';
  document.getElementById('profileBio').value = user.bio || '';
}

async function updateProfile(e) {
  e.preventDefault();
  const name = document.getElementById('profileName').value;
  const skills = document.getElementById('profileSkills').value.split(',').map(s => s.trim()).filter(s => s);
  const bio = document.getElementById('profileBio').value;

  const response = await fetch(`${API_URL}/auth/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ name, skills, bio })
  });
  if (response.ok) {
    alert('Profile updated');
    loadRecommendations();
  }
}

async function loadOpportunities() {
  const response = await fetch(`${API_URL}/opportunities`);
  const opportunities = await response.json();
  const list = document.getElementById('opportunityList');
  list.innerHTML = opportunities.map(opp => createOppCard(opp)).join('');
}

async function loadRecommendations() {
  const response = await fetch(`${API_URL}/recommendations/${studentId}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const recommendations = await response.json();
  const list = document.getElementById('recommendationList');
  if (recommendations.length === 0) {
    list.innerHTML = '<p class="text-muted">No recommendations yet. Add some skills to your profile!</p>';
  } else {
    list.innerHTML = recommendations.map(opp => createOppCard(opp)).join('');
  }
}

function createOppCard(opp) {
  return `
    <div class="col-md-6 mb-4">
      <div class="card h-100 shadow-sm">
        <div class="card-body">
          <h5 class="card-title fw-bold text-primary">${opp.title}</h5>
          <h6 class="card-subtitle mb-2 text-muted">${opp.companyName} - ${opp.location || 'Remote'}</h6>
          <p class="card-text">${opp.description}</p>
          <div class="mb-3">
            ${opp.requiredSkills.map(skill => `<span class="badge bg-secondary me-1">${skill}</span>`).join('')}
          </div>
          <button class="btn btn-outline-primary btn-sm w-100" onclick="apply('${opp._id}')">Apply Now</button>
        </div>
      </div>
    </div>
  `;
}

async function apply(opportunityId) {
  const response = await fetch(`${API_URL}/applications/apply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ opportunityId })
  });
  const data = await response.json();
  if (response.ok) {
    alert('Application submitted successfully!');
    loadApplications();
  } else {
    alert(data.message);
  }
}

async function loadApplications() {
  const response = await fetch(`${API_URL}/applications/student`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const applications = await response.json();
  const list = document.getElementById('applicationList');
  list.innerHTML = applications.map(app => `
    <tr>
      <td>${app.opportunityId.title}</td>
      <td>${app.opportunityId.companyName}</td>
      <td>${new Date(app.appliedAt).toLocaleDateString()}</td>
      <td><span class="badge bg-${getStatusColor(app.status)}">${app.status}</span></td>
    </tr>
  `).join('');
}

function getStatusColor(status) {
  switch (status) {
    case 'Accepted': return 'success';
    case 'Rejected': return 'danger';
    default: return 'warning text-dark';
  }
}

async function loadCertificates() {
  const response = await fetch(`${API_URL}/applications/certificates`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const certificates = await response.json();
  const list = document.getElementById('certificateList');
  if (certificates.length === 0) {
    list.innerHTML = '<p class="text-muted small">No certificates yet.</p>';
  } else {
    list.innerHTML = certificates.map(cert => `
      <div class="list-group-item">
        <div class="d-flex w-100 justify-content-between">
          <h6 class="mb-1">${cert.companyName}</h6>
          <small>${new Date(cert.issueDate).toLocaleDateString()}</small>
        </div>
        <p class="mb-1 small">${cert.hours} Hours</p>
        <a href="${API_URL}/applications/download/${cert.verificationCode}" class="btn btn-link btn-sm p-0">Download PDF</a>
      </div>
    `).join('');
  }
}
