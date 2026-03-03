const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

document.addEventListener('DOMContentLoaded', () => {
  loadCompanyOpportunities();
  document.getElementById('opportunityForm').addEventListener('submit', createOpportunity);
});

async function loadCompanyOpportunities() {
  const response = await fetch(`${API_URL}/opportunities/company`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const opportunities = await response.json();
  const list = document.getElementById('companyOpportunities');
  list.innerHTML = opportunities.map(opp => `
    <div class="col-md-6 mb-4">
      <div class="card h-100 shadow-sm">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <h5 class="card-title fw-bold text-primary mb-0">${opp.title}</h5>
            <span class="badge bg-${opp.status === 'Open' ? 'success' : 'secondary'}">${opp.status}</span>
          </div>
          <p class="card-text small text-muted">${opp.description}</p>
          <div class="mb-3">
            ${opp.requiredSkills.map(skill => `<span class="badge bg-light text-dark border me-1">${skill}</span>`).join('')}
          </div>
          <div class="d-grid gap-2 d-md-block">
            <button class="btn btn-outline-info btn-sm" onclick="viewApplicants('${opp._id}', '${opp.title}')">View Applicants</button>
            ${opp.status === 'Open' ? `<button class="btn btn-outline-success btn-sm" onclick="markAsCompleted('${opp._id}')">Complete Project</button>` : ''}
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

async function createOpportunity(e) {
  e.preventDefault();
  const title = document.getElementById('oppTitle').value;
  const description = document.getElementById('oppDescription').value;
  const skills = document.getElementById('oppSkills').value.split(',').map(s => s.trim()).filter(s => s);
  const location = document.getElementById('oppLocation').value;
  const hours = parseInt(document.getElementById('oppHours').value);

  const response = await fetch(`${API_URL}/opportunities`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ title, description, requiredSkills: skills, location, hours })
  });
  if (response.ok) {
    alert('Opportunity posted successfully');
    loadCompanyOpportunities();
    document.getElementById('opportunityForm').reset();
  }
}

async function viewApplicants(opportunityId, title) {
  document.getElementById('modalOppTitle').textContent = title;
  const response = await fetch(`${API_URL}/applications/opportunity/${opportunityId}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const applicants = await response.json();
  const list = document.getElementById('applicantList');
  if (applicants.length === 0) {
    list.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-muted">No applicants yet.</td></tr>';
  } else {
    list.innerHTML = applicants.map(app => `
      <tr>
        <td>${app.studentId.name}</td>
        <td>${app.studentId.skills?.join(', ') || 'N/A'}</td>
        <td>${app.studentId.email}</td>
        <td>
          ${app.status === 'Pending' ? `
            <button class="btn btn-success btn-sm" onclick="updateAppStatus('${app._id}', 'Accepted', '${opportunityId}', '${title}')">Accept</button>
            <button class="btn btn-danger btn-sm" onclick="updateAppStatus('${app._id}', 'Rejected', '${opportunityId}', '${title}')">Reject</button>
          ` : `<span class="badge bg-${app.status === 'Accepted' ? 'success' : 'danger'}">${app.status}</span>`}
        </td>
      </tr>
    `).join('');
  }
  const modal = new bootstrap.Modal(document.getElementById('applicantsModal'));
  modal.show();
}

async function updateAppStatus(appId, status, oppId, title) {
  const response = await fetch(`${API_URL}/applications/${appId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ status })
  });
  if (response.ok) {
    viewApplicants(oppId, title);
  }
}

async function markAsCompleted(opportunityId) {
  if (!confirm('Are you sure? This will generate certificates for all accepted applicants.')) return;
  const response = await fetch(`${API_URL}/applications/complete/${opportunityId}`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (response.ok) {
    alert('Project completed and certificates issued!');
    loadCompanyOpportunities();
  }
}
