const apiBase = 'http://localhost:5000';
const farmerForm = document.getElementById('farmer-form');
const farmersTableBody = document.getElementById('farmers-table-body');

const phoneModal = document.getElementById('phone-modal');
const closeModal = document.querySelector('.close');
const farmerNameSpan = document.getElementById('farmer-name');
const phoneList = document.getElementById('phone-list');
const newPhoneInput = document.getElementById('new-phone');
const addPhoneBtn = document.getElementById('add-phone-btn');

let currentFarmerId = null;
let isEditing = false;

window.deleteFarmer = deleteFarmer;

// Fetch all farmers
async function fetchFarmers() {
    const res = await fetch(`${apiBase}/farmers`);
    const farmers = await res.json();
    farmersTableBody.innerHTML = '';
    farmers.forEach(f => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${f.Farmer_ID}</td>
            <td>${f.First_Name} ${f.Last_Name}</td>
            <td>${f.Email_ID}</td>
            <td>${f.City}</td>
            <td>${f.State}</td>
            <td>${f.Land_Size}</td>
            <td>
                <button onclick="editFarmer(${f.Farmer_ID})">Edit</button>
                <button onclick="deleteFarmer(${f.Farmer_ID})">Delete</button>
                <button onclick="viewPhones(${f.Farmer_ID}, '${f.First_Name} ${f.Last_Name}')">Phones</button>
            </td>
        `;
        farmersTableBody.appendChild(tr);
    });
}

// Add or Update farmer
farmerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        First_Name: document.getElementById('First_Name').value,
        Last_Name: document.getElementById('Last_Name').value,
        Email_ID: document.getElementById('Email_ID').value,
        Date_of_Birth: document.getElementById('Date_of_Birth').value,
        Gender: document.getElementById('Gender').value,
        Street: document.getElementById('Street').value,
        City: document.getElementById('City').value,
        State: document.getElementById('State').value,
        PinCode: document.getElementById('PinCode').value,
        Land_Size: document.getElementById('Land_Size').value
    };

    if (isEditing && currentFarmerId) {
        // Update farmer
        await fetch(`${apiBase}/farmers/${currentFarmerId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        isEditing = false;
        currentFarmerId = null;
        farmerForm.querySelector('button').textContent = "Add Farmer";
    } else {
        // Add new farmer
        await fetch(`${apiBase}/farmers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
    }

    farmerForm.reset();
    fetchFarmers();
});

// Delete farmer
async function deleteFarmer(id) {
    if (confirm('Are you sure you want to delete this farmer?')) {
        const res = await fetch(`${apiBase}/farmers/${id}`, { method: 'DELETE' });
        const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Failed to delete farmer");
    } else {
      alert("Farmer deleted successfully");
        fetchFarmers();
    }
}}

// Edit farmer
async function editFarmer(id) {
    const res = await fetch(`${apiBase}/farmers/${id}`);
    const farmer = await res.json();
    if (!farmer) return alert("Farmer not found");

    document.getElementById('First_Name').value = farmer.First_Name;
    document.getElementById('Last_Name').value = farmer.Last_Name;
    document.getElementById('Email_ID').value = farmer.Email_ID;
    document.getElementById('Date_of_Birth').value = farmer.Date_of_Birth.split('T')[0]; // format yyyy-mm-dd
    document.getElementById('Gender').value = farmer.Gender;
    document.getElementById('Street').value = farmer.Street;
    document.getElementById('City').value = farmer.City;
    document.getElementById('State').value = farmer.State;
    document.getElementById('PinCode').value = farmer.PinCode;
    document.getElementById('Land_Size').value = farmer.Land_Size;

    currentFarmerId = id;
    isEditing = true;
    farmerForm.querySelector('button').textContent = "Update Farmer";
}

// View phone numbers
async function viewPhones(id, name) {
    currentFarmerId = id;
    farmerNameSpan.textContent = name;
    const res = await fetch(`${apiBase}/farmers/${id}/phones`);
    const phones = await res.json();
    phoneList.innerHTML = '';
    phones.forEach(p => {
        const li = document.createElement('li');
        li.textContent = p.Phone_Number;
        phoneList.appendChild(li);
    });
    phoneModal.style.display = 'block';
}

// Add phone number
addPhoneBtn.addEventListener('click', async () => {
    const phone = newPhoneInput.value;
    if (!phone) return alert('Enter a phone number');
    await fetch(`${apiBase}/farmers/${currentFarmerId}/phones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ Phone_Number: phone })
    });
    newPhoneInput.value = '';
    viewPhones(currentFarmerId, farmerNameSpan.textContent);
});

// Close modal
closeModal.addEventListener('click', () => {
    phoneModal.style.display = 'none';
});

// Initial fetch
fetchFarmers();

const detailsContainer = document.getElementById('details-container');

// Utility to clear details section
function clearDetails() {
  detailsContainer.innerHTML = '';
}

// View Bank Details
async function viewBank() {
  if (!currentFarmerId) return alert('Select a farmer first.');
  const res = await fetch(`${apiBase}/farmers/${currentFarmerId}/bank`);
  const data = await res.json();

  clearDetails();
  detailsContainer.innerHTML = `
    <h3>Bank Details for Farmer #${currentFarmerId}</h3>
    ${data?.Bank_Name ? `
      <p><b>Bank Name:</b> ${data.Bank_Name}</p>
      <p><b>Account Type:</b> ${data.Account_Type}</p>
      <p><b>Branch:</b> ${data.Branch}</p>
      <p><b>IFSC:</b> ${data.IFSC}</p>
      <p><b>Account Number:</b> ${data.Account_Number}</p>
    ` : `<p>No bank details found.</p>`}

    <h4>Add/Update Bank Account</h4>
    <form id="bank-form">
      <input type="text" placeholder="Bank Name" id="Bank_Name" required>
      <select id="Account_Type" required>
        <option value="">Select Type</option>
        <option value="Savings">Savings</option>
        <option value="Current">Current</option>
        <option value="Fixed Deposit">Fixed Deposit</option>
      </select>
      <input type="text" placeholder="Branch" id="Branch" required>
      <input type="text" placeholder="IFSC" id="IFSC" required>
      <input type="text" placeholder="Account Number" id="Account_Number" required>
      <button type="submit">Save Bank</button>
    </form>
  `;

  document.getElementById('bank-form').onsubmit = async (e) => {
    e.preventDefault();
    const payload = {
      Bank_Name: document.getElementById('Bank_Name').value,
      Account_Type: document.getElementById('Account_Type').value,
      Branch: document.getElementById('Branch').value,
      IFSC: document.getElementById('IFSC').value,
      Account_Number: document.getElementById('Account_Number').value
    };

    const res = await fetch(`${apiBase}/farmers/${currentFarmerId}/bank`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    alert(data.message);
    viewBank(); // refresh
  };
}

// View Crops
async function viewCrops() {
  if (!currentFarmerId) return alert('Select a farmer first.');
  const res = await fetch(`${apiBase}/farmers/${currentFarmerId}/crops`);
  const crops = await res.json();

  clearDetails();
  detailsContainer.innerHTML = `
    <h3>Crops for Farmer #${currentFarmerId}</h3>
    <ul>
      ${crops.map(c => `
        <li><b>${c.Crop_Name}</b> (${c.Type}) - ${c.Fertilizers_Used}</li>
      `).join('') || '<p>No crops found.</p>'}
    </ul>

    <h4>Add New Crop</h4>
    <form id="crop-form">
      <input type="text" id="Crop_Name" placeholder="Crop Name" required>
      <input type="date" id="Harvest_Start" required>
      <input type="date" id="Harvest_End" required>
      <input type="text" id="Fertilizers_Used" placeholder="Fertilizers Used" required>
      <select id="Type" required>
        <option value="">Select Type</option>
        <option value="Rabi">Rabi</option>
        <option value="Kharif">Kharif</option>
        <option value="Zaid">Zaid</option>
      </select>
      <button type="submit">Add Crop</button>
    </form>
  `;

  document.getElementById('crop-form').onsubmit = async (e) => {
    e.preventDefault();
    const payload = {
      Crop_Name: document.getElementById('Crop_Name').value,
      Harvest_Start: document.getElementById('Harvest_Start').value,
      Harvest_End: document.getElementById('Harvest_End').value,
      Fertilizers_Used: document.getElementById('Fertilizers_Used').value,
      Type: document.getElementById('Type').value
    };

    const res = await fetch(`${apiBase}/farmers/${currentFarmerId}/crops`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    alert(data.message);
    viewCrops(); // refresh
  };
}

// View Policies
async function viewPolicies() {
  if (!currentFarmerId) return alert('Select a farmer first.');
  const res = await fetch(`${apiBase}/farmers/${currentFarmerId}/policies`);
  const policies = await res.json();

  clearDetails();
  detailsContainer.innerHTML = `
    <h3>Policies for Farmer #${currentFarmerId}</h3>
    <ul>
      ${policies.map(p => `
        <li>${p.Scheme_Name} - ₹${p.Amount_Granted} (${p.Eligibility})</li>
      `).join('') || '<p>No policies found.</p>'}
    </ul>

    <h4>Grant New Policy</h4>
    <form id="policy-form">
      <input type="text" id="Scheme_Name" placeholder="Scheme Name" required>
      <input type="number" id="Amount_Granted" placeholder="Amount" required>
      <input type="text" id="Eligibility" placeholder="Eligibility" required>
      <input type="text" id="Aadhar_Number" placeholder="Aadhar Number" required>
      <input type="text" id="PAN_Number" placeholder="PAN Number" required>
      <input type="text" id="Ration_Card" placeholder="Ration Card" required>
      <button type="submit">Grant</button>
    </form>
  `;

  document.getElementById('policy-form').onsubmit = async (e) => {
    e.preventDefault();
    const payload = {
      Scheme_Name: document.getElementById('Scheme_Name').value,
      Amount_Granted: document.getElementById('Amount_Granted').value,
      Eligibility: document.getElementById('Eligibility').value,
      Aadhar_Number: document.getElementById('Aadhar_Number').value,
      PAN_Number: document.getElementById('PAN_Number').value,
      Ration_Card: document.getElementById('Ration_Card').value
    };

    const res = await fetch(`${apiBase}/farmers/${currentFarmerId}/policies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    alert(data.message);
    viewPolicies(); // refresh
  };
}

// View Tax
async function viewTax() {
  if (!currentFarmerId) return alert('Select a farmer first.');
  const res = await fetch(`${apiBase}/farmers/${currentFarmerId}/tax`);
  const taxes = await res.json();

  clearDetails();
  detailsContainer.innerHTML = `
    <h3>Tax Details for Farmer #${currentFarmerId}</h3>
    <ul>
      ${taxes.map(t => `
        <li>${t.Tax_Type} (${t.Tax_Period}) - ₹${t.Tax_Amount} [${t.Current_Status}]</li>
      `).join('') || '<p>No tax details found.</p>'}
    </ul>

    <h4>Update Tax Status</h4>
    <form id="tax-form">
      <select id="Current_Status" required>
        <option value="">Select Status</option>
        <option value="Paid">Paid</option>
        <option value="Unpaid">Unpaid</option>
      </select>
      <button type="submit">Update</button>
    </form>
  `;

  document.getElementById('tax-form').onsubmit = async (e) => {
    e.preventDefault();
    const res = await fetch(`${apiBase}/farmers/${currentFarmerId}/tax`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ Current_Status: document.getElementById('Current_Status').value })
    });

    const data = await res.json();
    alert(data.message);
    viewTax();
  };
}
