const flowDefinitions = {
  vehicle: {
    label: 'Vehicle Quote',
    steps: [
      {
        title: 'Vehicle & Driver Details',
        fields: [
          { name: 'vehicleMake', label: 'Vehicle Make', type: 'text', placeholder: 'Toyota', required: true },
          { name: 'vehicleModel', label: 'Vehicle Model', type: 'text', placeholder: 'Corolla', required: true },
          { name: 'vehicleYear', label: 'Year', type: 'number', placeholder: '2022', required: true },
          { name: 'driverAge', label: 'Driver Age', type: 'number', placeholder: '35', required: true }
        ]
      },
      {
        title: 'Usage & Security',
        fields: [
          { name: 'usageType', label: 'Primary Usage', type: 'select', options: ['Private', 'Business', 'Ride-share'], required: true },
          { name: 'parkingType', label: 'Night Parking', type: 'select', options: ['Garage', 'Carport', 'Street'], required: true },
          { name: 'trackingDevice', label: 'Tracking Device Installed', type: 'select', options: ['Yes', 'No'], required: true }
        ]
      },
      { title: 'Review & Quote', summary: true }
    ]
  },
  buildings: {
    label: 'Buildings Quote',
    steps: [
      {
        title: 'Property Details',
        fields: [
          { name: 'propertyType', label: 'Property Type', type: 'select', options: ['House', 'Townhouse', 'Apartment'], required: true },
          { name: 'buildingValue', label: 'Building Replacement Value (R)', type: 'number', placeholder: '1800000', required: true },
          { name: 'roofType', label: 'Roof Type', type: 'select', options: ['Tile', 'Thatch', 'Metal'], required: true }
        ]
      },
      {
        title: 'Risk & Occupancy',
        fields: [
          { name: 'addressZone', label: 'Risk Area', type: 'select', options: ['Low', 'Medium', 'High'], required: true },
          { name: 'securityLevel', label: 'Security Measures', type: 'select', options: ['Basic', 'Armed Response', 'Estate Security'], required: true },
          { name: 'occupancy', label: 'Occupancy', type: 'select', options: ['Owner Occupied', 'Tenant Occupied', 'Holiday Home'], required: true }
        ]
      },
      { title: 'Review & Quote', summary: true }
    ]
  },
  contents: {
    label: 'Contents Quote',
    steps: [
      {
        title: 'Household Contents',
        fields: [
          { name: 'contentsValue', label: 'Estimated Contents Value (R)', type: 'number', placeholder: '450000', required: true },
          { name: 'highValueItems', label: 'High Value Items Included', type: 'select', options: ['Yes', 'No'], required: true },
          { name: 'residenceType', label: 'Residence Type', type: 'select', options: ['House', 'Apartment', 'Townhouse'], required: true }
        ]
      },
      {
        title: 'Protection & Claims',
        fields: [
          { name: 'alarm', label: 'Alarm System', type: 'select', options: ['Yes', 'No'], required: true },
          { name: 'pastClaims', label: 'Claims in Last 3 Years', type: 'select', options: ['0', '1', '2+'], required: true },
          { name: 'portableAddOn', label: 'Add Portable Possessions Cover', type: 'select', options: ['Yes', 'No'], required: true }
        ]
      },
      { title: 'Review & Quote', summary: true }
    ]
  },
  pet: {
    label: 'Pet Insurance Quote',
    steps: [
      {
        title: 'Pet Profile',
        fields: [
          { name: 'petType', label: 'Pet Type', type: 'select', options: ['Dog', 'Cat'], required: true },
          { name: 'petBreed', label: 'Breed', type: 'text', placeholder: 'Labrador', required: true },
          { name: 'petAge', label: 'Age (years)', type: 'number', placeholder: '4', required: true }
        ]
      },
      {
        title: 'Health & Plan',
        fields: [
          { name: 'preExisting', label: 'Pre-existing Conditions', type: 'select', options: ['None', 'Minor', 'Chronic'], required: true },
          { name: 'planType', label: 'Plan Type', type: 'select', options: ['Accident Only', 'Accident + Illness', 'Comprehensive'], required: true },
          { name: 'vetPreference', label: 'Preferred Vet Network', type: 'select', options: ['Any', 'Network Only'], required: true }
        ]
      },
      { title: 'Review & Quote', summary: true }
    ]
  }
};

let currentFlow = 'vehicle';
let currentStep = 0;
const formState = {};

const stepEls = [document.getElementById('step-1'), document.getElementById('step-2'), document.getElementById('step-3')];
const nextBtn = document.getElementById('nextBtn');
const backBtn = document.getElementById('backBtn');
const progressBar = document.getElementById('flowProgressBar');
const flowLabel = document.getElementById('currentFlowLabel');
const flowProgress = document.getElementById('currentFlowProgress');

function getFlowState() {
  if (!formState[currentFlow]) formState[currentFlow] = {};
  return formState[currentFlow];
}

function renderField(field, value = '') {
  if (field.type === 'select') {
    return `<label>${field.label}<select name="${field.name}" ${field.required ? 'required' : ''}>
      <option value="">Select</option>
      ${field.options.map(o => `<option value="${o}" ${value === o ? 'selected' : ''}>${o}</option>`).join('')}
    </select></label>`;
  }
  return `<label>${field.label}<input type="${field.type}" name="${field.name}" value="${value}" placeholder="${field.placeholder || ''}" ${field.required ? 'required' : ''}></label>`;
}

function estimatePremium(flowKey, state) {
  let base = { vehicle: 850, buildings: 620, contents: 480, pet: 390 }[flowKey] || 500;
  Object.values(state).forEach(v => {
    const n = Number(v);
    if (!Number.isNaN(n) && n > 0) base += Math.min(350, Math.floor(n / 100));
  });
  return Math.max(250, base);
}

function renderSummary(flowKey, state) {
  const premium = estimatePremium(flowKey, state);
  const rows = Object.entries(state).map(([k, v]) => `<tr><td>${k}</td><td>${v || '-'}</td></tr>`).join('');
  return `<div class="summary-card">
    <h4>Your ${flowDefinitions[flowKey].label} summary</h4>
    <table class="summary-table"><tbody>${rows || '<tr><td colspan="2">No details captured yet.</td></tr>'}</tbody></table>
    <p class="estimated">Estimated monthly premium: <strong>R ${premium.toLocaleString()}</strong></p>
    <p class="note">This is a demo estimate and not a binding quote.</p>
  </div>`;
}

function persistCurrentStepFields() {
  const container = stepEls[currentStep];
  const state = getFlowState();
  container.querySelectorAll('input, select').forEach(el => { state[el.name] = el.value; });
}

function validateCurrentStep() {
  const container = stepEls[currentStep];
  const inputs = Array.from(container.querySelectorAll('input, select'));
  for (const el of inputs) {
    if (!el.checkValidity()) {
      el.reportValidity();
      return false;
    }
  }
  return true;
}

function renderWizard() {
  const flow = flowDefinitions[currentFlow];
  const state = getFlowState();

  flow.steps.forEach((step, idx) => {
    const isActive = idx === currentStep;
    stepEls[idx].classList.toggle('active', isActive);

    if (step.summary) {
      stepEls[idx].innerHTML = `<h3>${step.title}</h3>${renderSummary(currentFlow, state)}`;
    } else {
      stepEls[idx].innerHTML = `<h3>${step.title}</h3><div class="field-grid">${step.fields.map(f => renderField(f, state[f.name] || '')).join('')}</div>`;
    }
  });

  backBtn.disabled = currentStep === 0;
  nextBtn.textContent = currentStep === flow.steps.length - 1 ? 'Submit Quote Request' : 'Next';

  const progressPct = ((currentStep + 1) / flow.steps.length) * 100;
  progressBar.style.width = `${progressPct}%`;
  flowLabel.textContent = flow.label;
  flowProgress.textContent = `Step ${currentStep + 1} of ${flow.steps.length}`;
}

function onNext() {
  const flow = flowDefinitions[currentFlow];
  if (currentStep < flow.steps.length - 1) {
    if (!validateCurrentStep()) return;
    persistCurrentStepFields();
    currentStep += 1;
    renderWizard();
    return;
  }

  persistCurrentStepFields();
  alert(`${flow.label} submitted successfully. Our advisor will contact you shortly.`);
  currentStep = 0;
  renderWizard();
}

function onBack() {
  if (currentStep === 0) return;
  persistCurrentStepFields();
  currentStep -= 1;
  renderWizard();
}

function setupFlowTabs() {
  const tabs = document.querySelectorAll('.flow-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      persistCurrentStepFields();
      currentFlow = tab.dataset.flow;
      currentStep = 0;
      renderWizard();
    });
  });
}

nextBtn.addEventListener('click', onNext);
backBtn.addEventListener('click', onBack);
setupFlowTabs();
renderWizard();
