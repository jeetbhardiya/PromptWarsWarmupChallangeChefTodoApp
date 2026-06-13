/**
 * ChefFlow - Core Application Logic
 * Pure Client-Side JavaScript micro-app
 */

// --- 1. Global State Management ---
const state = {
  apiKey: localStorage.getItem('chef_flow_api_key') || '',
  demoMode: localStorage.getItem('chef_flow_demo_mode') !== 'false', // Default to true if not set
  currentRecipe: null,
  timers: {}, // Track time remaining (seconds) by step index/ID
  timerIntervals: {}, // Track setInterval handles by step index/ID
  timerTotals: {} // Track initial timer durations by step index/ID
};

// --- 2. Mock Recipe Database (Demo Mode fallback) ---
const demoRecipes = {
  'Relaxed-30-None': {
    mealName: 'Creamy Sun-Dried Tomato & Spinach Gnocchi',
    description: 'A luxurious, comforting Italian dish cooked in a single pan. Rich garlic-basil cream sauce infused with sweet sun-dried tomatoes and fresh baby spinach.',
    totalPrepTime: '10 mins',
    totalCookTime: '20 mins',
    difficulty: 'Easy',
    fridgeCheck: ['Garlic', 'Spinach', 'Olive Oil', 'Salt & Pepper'],
    shoppingList: ['Gnocchi (500g)', 'Sun-dried tomatoes in oil', 'Heavy cream (200ml)', 'Parmesan cheese'],
    schedule: [
      { time: 'Minutes 0-5', task: 'Mise en Place', details: 'Peel and mince 4 cloves of garlic. Drain and slice 1/2 cup of sun-dried tomatoes. Measure out cream and cheese.', timer: 300 },
      { time: 'Minutes 5-10', task: 'Sauté Aromatics', details: 'Heat 2 tbsp of oil from the sun-dried tomato jar in a large skillet over medium heat. Sauté the minced garlic and sliced tomatoes until fragrant (about 2 minutes).', timer: 120 },
      { time: 'Minutes 10-18', task: 'Simmer Sauce & Cook Gnocchi', details: 'Pour in 200ml of heavy cream, 1/2 cup of water (or vegetable broth), and bring to a simmer. Add gnocchi straight from the package. Cover and simmer for 6-8 minutes until gnocchi is tender.', timer: 480 },
      { time: 'Minutes 18-25', task: 'Fold in Spinach & Finish', details: 'Uncover the pan, stir in 3 cups of fresh baby spinach and 1/2 cup of grated parmesan. Toss continuously until spinach is wilted and the sauce has thickened. Season with salt and pepper.', timer: 300 },
      { time: 'Minutes 25-30', task: 'Plate and Rest', details: 'Turn off the heat. Let the dish sit for 2 minutes to let the cream sauce settle. Garnish with extra parmesan and cracked black pepper before serving.' }
    ]
  },
  'Super Busy-15-High Protein': {
    mealName: 'Lightning-Fast Sesame Peanut Chicken Cup',
    description: 'A high-protein savory dish utilizing quick-cook chicken breast and standard pantry items. Maximum speed, minimal cleanup.',
    totalPrepTime: '5 mins',
    totalCookTime: '10 mins',
    difficulty: 'Easy',
    fridgeCheck: ['Chicken Breast', 'Garlic', 'Soy Sauce'],
    shoppingList: ['Peanut butter', 'Sesame oil', 'Green onions', 'Pre-cooked microwave rice bowl'],
    schedule: [
      { time: 'Minutes 0-4', task: 'Prep & Whisk Sauce', details: 'Chop chicken breast into small 1/2-inch cubes (smaller pieces cook faster!). In a small bowl, whisk 2 tbsp peanut butter, 1 tbsp soy sauce, 1 tsp sesame oil, and 2 tbsp warm water until smooth.', timer: 240 },
      { time: 'Minutes 4-9', task: 'Sauté Chicken', details: 'Heat a splash of oil in a hot pan. Cook chicken cubes with minced garlic until golden brown and cooked through (about 4-5 minutes).', timer: 270 },
      { time: 'Minutes 9-12', task: 'Toss and Microwave Rice', details: 'Pour the peanut sauce directly into the pan with chicken. Reduce heat to low and toss for 1 minute until glazed. Meanwhile, pop the rice bowl in the microwave for 90 seconds.', timer: 90 },
      { time: 'Minutes 12-15', task: 'Assemble and Serve', details: 'Layer the hot rice in a bowl, top with the sticky sesame chicken, and garnish with sliced green onions and sesame seeds.' }
    ]
  },
  'Moderate-30-High Protein': {
    mealName: 'Lemon Butter Herb Seared Salmon',
    description: 'A crisp, skin-on seared salmon fillet served alongside a light garlic zucchini salad. High protein, packed with healthy omega-3 fats.',
    totalPrepTime: '10 mins',
    totalCookTime: '15 mins',
    difficulty: 'Easy',
    fridgeCheck: ['Salmon Fillets', 'Zucchini', 'Garlic', 'Butter', 'Lemon'],
    shoppingList: ['Fresh dill or parsley', 'Olive oil'],
    schedule: [
      { time: 'Minutes 0-8', task: 'Prep Salmon and Zucchini', details: 'Pat salmon fillets dry with paper towels (crucial for crispy skin). Season both sides with salt and pepper. Slice zucchini into thin rounds. Mince 3 cloves of garlic.', timer: 480 },
      { time: 'Minutes 8-15', task: 'Sear the Salmon', details: 'Heat 1 tbsp olive oil in a skillet over medium-high heat. Place salmon skin-side down. Press gently for 10 seconds. Cook for 4-5 minutes until skin is crispy, flip and cook for 2 more minutes. Remove to a plate.', timer: 420 },
      { time: 'Minutes 15-20', task: 'Sauté Zucchini & Make Sauce', details: 'In the same pan, reduce heat to medium. Add 1 tbsp butter and zucchini slices. Sauté for 3 minutes until tender. Toss in minced garlic for the final 30 seconds. Remove zucchini and place next to salmon.', timer: 180 },
      { time: 'Minutes 20-25', task: 'Baste & Finish', details: 'Add another 1 tbsp butter to the warm pan, squeeze in half a lemon, and add chopped dill. Stir rapidly to emulsify. Pour this warm lemon-dill butter over the salmon and zucchini.' }
    ]
  },
  'Super Busy-30-Vegan': {
    mealName: 'Spicy Peanut Tofu & Broccoli Skillet',
    description: 'Crispy cubed tofu and tender broccoli florets coated in a spicy, savory peanut sauce. Perfect for a fast, filling vegan meal.',
    totalPrepTime: '10 mins',
    totalCookTime: '15 mins',
    difficulty: 'Easy',
    fridgeCheck: ['Tofu block', 'Broccoli', 'Garlic', 'Soy Sauce'],
    shoppingList: ['Peanut butter', 'Sriracha', 'Maple syrup', 'Sesame oil'],
    schedule: [
      { time: 'Minutes 0-7', task: 'Press Tofu & Prep Veggies', details: 'Wrap tofu in paper towels and press with a heavy plate to drain water. Chop broccoli into bite-size florets. Mince 2 cloves of garlic.', timer: 420 },
      { time: 'Minutes 7-10', task: 'Make Spicy Sauce', details: 'In a bowl, mix 3 tbsp peanut butter, 1.5 tbsp soy sauce, 1 tbsp sriracha, 1 tsp maple syrup, 1 tsp sesame oil, and 3 tbsp hot water.', timer: 180 },
      { time: 'Minutes 10-17', task: 'Pan-Fry Tofu', details: 'Cube the pressed tofu. Heat 1 tbsp oil in a non-stick pan over medium-high heat. Fry tofu cubes until lightly golden on all sides (about 6-7 minutes).', timer: 420 },
      { time: 'Minutes 17-23', task: 'Add Broccoli & Steam', details: 'Add broccoli florets and minced garlic to the pan. Add 2 tbsp of water and cover with a lid to steam the broccoli for 3 minutes.', timer: 180 },
      { time: 'Minutes 23-30', task: 'Glaze and Serve', details: 'Pour the peanut sauce over the tofu and broccoli. Toss well on low heat for 2 minutes until everything is coated and the sauce is sticky. Garnish with peanuts.' }
    ]
  }
};

// --- 3. DOM Cache & Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  // Navigation & Toggle Panels
  const sectionInputs = document.getElementById('section-inputs');
  const sectionDashboard = document.getElementById('section-dashboard');
  const btnBackToInput = document.getElementById('btn-back-to-input');

  // Input Form Controls
  const formGenerator = document.getElementById('form-flow-generator');
  const rangeTime = document.getElementById('input-time');
  const spanTimeVal = document.getElementById('time-val');
  const inputIngredients = document.getElementById('input-ingredients');
  const inputDiet = document.getElementById('input-diet');
  const inputMood = document.getElementById('input-mood');
  const btnGenerate = document.getElementById('btn-generate');
  const btnDemoMode = document.getElementById('btn-demo-mode');
  const demoStatus = document.getElementById('demo-status');

  // Dashboard Detail Containers
  const mealTitle = document.getElementById('meal-title');
  const mealDesc = document.getElementById('meal-desc');
  const mealPrep = document.getElementById('meal-prep');
  const mealCook = document.getElementById('meal-cook');
  const mealDifficulty = document.getElementById('meal-difficulty');
  const listFridge = document.getElementById('list-fridge');
  const listShopping = document.getElementById('list-shopping');
  const shoppingContainer = document.getElementById('shopping-container');

  // Timeline Progress & Wrapper
  const timelineSteps = document.getElementById('timeline-steps');
  const completedCount = document.getElementById('completed-count');
  const totalCount = document.getElementById('total-count');
  const progressBarFill = document.getElementById('progress-bar-fill');

  // Add Step Form Elements
  const btnShowAddForm = document.getElementById('btn-show-add-form');
  const formAddStep = document.getElementById('form-add-step');
  const btnCancelAddStep = document.getElementById('btn-cancel-add-step');

  // Modal Settings Elements
  const btnOpenSettings = document.getElementById('btn-open-settings');
  const btnCloseSettings = document.getElementById('btn-close-settings');
  const modalSettings = document.getElementById('modal-settings');
  const inputApiKey = document.getElementById('input-api-key');
  const btnSaveSettings = document.getElementById('btn-save-settings');
  const btnClearSettings = document.getElementById('btn-clear-settings');

  // --- Initial Render Checks ---
  updateDemoButtonUI();

  // Load saved state if exists
  const savedRecipe = localStorage.getItem('chef_flow_active_recipe');
  if (savedRecipe) {
    try {
      state.currentRecipe = JSON.parse(savedRecipe);
      renderDashboard();
      showDashboard(true);
    } catch (e) {
      console.error('Error loading stored recipe:', e);
      localStorage.removeItem('chef_flow_active_recipe');
    }
  }

  // --- 4. Event Listeners ---
  
  // Update minutes text during slider drag
  rangeTime.addEventListener('input', (e) => {
    spanTimeVal.textContent = e.target.value;
  });

  // Toggle Demo Mode
  btnDemoMode.addEventListener('click', () => {
    state.demoMode = !state.demoMode;
    localStorage.setItem('chef_flow_demo_mode', state.demoMode);
    updateDemoButtonUI();
    
    if (!state.demoMode && !state.apiKey) {
      alert("Demo Mode is OFF, but no Gemini API Key is configured. Please click the Settings gear icon in the top right to configure your API key.");
    }
  });

  // Settings Modal controls
  btnOpenSettings.addEventListener('click', () => {
    inputApiKey.value = state.apiKey;
    modalSettings.classList.remove('hidden');
  });

  const closeModal = () => modalSettings.classList.add('hidden');
  btnCloseSettings.addEventListener('click', closeModal);
  
  modalSettings.addEventListener('click', (e) => {
    if (e.target === modalSettings) closeModal();
  });

  btnSaveSettings.addEventListener('click', () => {
    const keyVal = inputApiKey.value.trim();
    if (keyVal) {
      state.apiKey = keyVal;
      localStorage.setItem('chef_flow_api_key', keyVal);
      // Turn off demo mode if user sets an API key, assuming they want to use AI
      state.demoMode = false;
      localStorage.setItem('chef_flow_demo_mode', 'false');
      updateDemoButtonUI();
      closeModal();
      alert("Settings saved successfully! Ready to generate customized recipes via Gemini API.");
    } else {
      alert("Please enter a valid API Key or close settings.");
    }
  });

  btnClearSettings.addEventListener('click', () => {
    state.apiKey = '';
    localStorage.removeItem('chef_flow_api_key');
    state.demoMode = true;
    localStorage.setItem('chef_flow_demo_mode', 'true');
    inputApiKey.value = '';
    updateDemoButtonUI();
    closeModal();
    alert("API Key cleared. Reverted back to Demo Mode.");
  });

  // Back button to show form again
  btnBackToInput.addEventListener('click', () => {
    // Clear intervals before navigating away
    clearAllIntervals();
    showDashboard(false);
  });

  // Show Add Step Form togglers
  btnShowAddForm.addEventListener('click', () => {
    btnShowAddForm.classList.add('hidden');
    formAddStep.classList.remove('hidden');
    formAddStep.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  const hideAddForm = () => {
    formAddStep.reset();
    formAddStep.classList.add('hidden');
    btnShowAddForm.classList.remove('hidden');
  };
  btnCancelAddStep.addEventListener('click', hideAddForm);

  // Submit Add Step Form
  formAddStep.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state.currentRecipe) return;

    const timeVal = document.getElementById('add-step-time').value.trim();
    const taskVal = document.getElementById('add-step-task').value.trim();
    const detailsVal = document.getElementById('add-step-details').value.trim();
    const timerMin = parseFloat(document.getElementById('add-step-timer').value);
    
    const newStep = {
      time: timeVal,
      task: taskVal,
      details: detailsVal || '',
      completed: false
    };

    if (!isNaN(timerMin) && timerMin > 0) {
      newStep.timer = Math.round(timerMin * 60); // convert to seconds
    }

    state.currentRecipe.schedule.push(newStep);
    saveState();
    renderTimeline();
    hideAddForm();
  });

  // Submit Cooking Flow Generator Form
  formGenerator.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Get parameters
    const busyness = document.querySelector('input[name="busyness"]:checked').value;
    const cookingTime = parseInt(rangeTime.value);
    const diet = inputDiet.value;
    const ingredients = inputIngredients.value.trim();
    const mood = inputMood.value.trim();

    // Verify key configuration
    if (!state.demoMode && !state.apiKey) {
      alert("Please configure a Gemini API key or enable Demo Mode to run.");
      btnOpenSettings.click();
      return;
    }

    // Enter loading state
    btnGenerate.classList.add('loading');
    btnGenerate.disabled = true;

    try {
      if (state.demoMode) {
        // Simulate network latency for a realistic micro-app AI feel
        await new Promise((resolve) => setTimeout(resolve, 1500));
        
        // Find best match in our demo database
        const key = `${busyness}-${cookingTime}-${diet}`;
        const defaultKey = 'Relaxed-30-None';
        
        const matched = demoRecipes[key] || demoRecipes[`Moderate-30-High Protein`] || demoRecipes[defaultKey];
        
        // Clone object to avoid modifying constants
        state.currentRecipe = JSON.parse(JSON.stringify(matched));
        
        // Ensure steps have a completed state initialized
        state.currentRecipe.schedule.forEach(step => step.completed = false);
      } else {
        // Run AI request
        state.currentRecipe = await fetchRecipeFromGemini(busyness, cookingTime, diet, ingredients, mood);
      }

      // Save state & Draw page
      saveState();
      renderDashboard();
      showDashboard(true);
      
    } catch (err) {
      console.error(err);
      alert(`Error generating recipe: ${err.message || 'Unknown network error. Check your API key or connection.'}`);
    } finally {
      btnGenerate.classList.remove('loading');
      btnGenerate.disabled = false;
    }
  });

  // --- 5. Application Render Functions ---

  function updateDemoButtonUI() {
    if (state.demoMode) {
      demoStatus.textContent = 'ON';
      btnDemoMode.classList.remove('btn-secondary');
      btnDemoMode.classList.add('btn-primary');
    } else {
      demoStatus.textContent = 'OFF';
      btnDemoMode.classList.remove('btn-primary');
      btnDemoMode.classList.add('btn-secondary');
    }
  }

  function showDashboard(active) {
    if (active) {
      sectionInputs.classList.add('hidden');
      sectionDashboard.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      sectionDashboard.classList.add('hidden');
      sectionInputs.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function renderDashboard() {
    if (!state.currentRecipe) return;

    // Fill meal metadata cards
    mealTitle.textContent = state.currentRecipe.mealName;
    mealDesc.textContent = state.currentRecipe.description || 'Customized cooking schedule.';
    mealPrep.textContent = state.currentRecipe.totalPrepTime || 'N/A';
    mealCook.textContent = state.currentRecipe.totalCookTime || 'N/A';
    mealDifficulty.textContent = state.currentRecipe.difficulty || 'Easy';

    // Populate Fridge ingredients
    listFridge.innerHTML = '';
    const fridgeItems = state.currentRecipe.fridgeCheck || [];
    if (fridgeItems.length > 0) {
      fridgeItems.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        listFridge.appendChild(li);
      });
    } else {
      const li = document.createElement('li');
      li.textContent = 'All available ingredients in fridge used';
      listFridge.appendChild(li);
    }

    // Populate Shopping List
    listShopping.innerHTML = '';
    const shoppingItems = state.currentRecipe.shoppingList || [];
    if (shoppingItems.length > 0) {
      shoppingContainer.classList.remove('hidden');
      shoppingItems.forEach((item, index) => {
        const li = document.createElement('li');
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = `shop-item-${index}`;
        checkbox.checked = item.purchased || false;
        
        checkbox.addEventListener('change', (e) => {
          item.purchased = e.target.checked;
          saveState();
        });

        const span = document.createElement('span');
        span.textContent = typeof item === 'string' ? item : item.name;

        li.appendChild(checkbox);
        li.appendChild(span);
        listShopping.appendChild(li);
      });
    } else {
      shoppingContainer.classList.add('hidden');
    }

    // Render schedule timeline
    renderTimeline();
  }

  function renderTimeline() {
    if (!state.currentRecipe || !state.currentRecipe.schedule) return;
    
    // Clear out previous timelines
    timelineSteps.innerHTML = '';
    
    const steps = state.currentRecipe.schedule;
    let completed = 0;
    
    steps.forEach((step, index) => {
      if (step.completed) completed++;
      
      const stepCard = document.createElement('div');
      stepCard.className = `card step-card ${step.completed ? 'completed' : ''}`;
      stepCard.id = `step-card-${index}`;
      
      // Node Dot
      const marker = document.createElement('div');
      marker.className = 'step-marker';
      marker.addEventListener('click', () => toggleStepCompleted(index));
      stepCard.appendChild(marker);
      
      // Main layout
      const layout = document.createElement('div');
      layout.className = 'step-layout';
      
      // Left Checkbox button
      const checkBtn = document.createElement('button');
      checkBtn.className = 'step-check-btn';
      checkBtn.setAttribute('aria-label', step.completed ? 'Mark step incomplete' : 'Mark step complete');
      checkBtn.innerHTML = step.completed 
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="18" height="18" rx="4" ry="4"></rect></svg>`;
      checkBtn.addEventListener('click', () => toggleStepCompleted(index));
      layout.appendChild(checkBtn);
      
      // Main textual information
      const main = document.createElement('div');
      main.className = 'step-main';
      
      const headerInfo = document.createElement('div');
      headerInfo.className = 'step-header-info';
      
      const title = document.createElement('h3');
      title.className = 'step-title';
      title.textContent = step.task;
      
      const timeBadge = document.createElement('span');
      timeBadge.className = 'step-time';
      timeBadge.textContent = step.time;
      
      headerInfo.appendChild(title);
      headerInfo.appendChild(timeBadge);
      main.appendChild(headerInfo);
      
      const details = document.createElement('p');
      details.className = 'step-details';
      details.textContent = step.details;
      main.appendChild(details);

      // Render Timer widget if defined
      if (step.timer && step.timer > 0) {
        const timerWrapper = createTimerWidget(index, step.timer);
        main.appendChild(timerWrapper);
      }
      
      layout.appendChild(main);
      
      // Action buttons (Edit/Delete)
      const actions = document.createElement('div');
      actions.className = 'step-actions';
      
      const editBtn = document.createElement('button');
      editBtn.className = 'btn-inline-action';
      editBtn.setAttribute('aria-label', 'Edit step');
      editBtn.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2.5" fill="none"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`;
      editBtn.addEventListener('click', () => showEditInline(index, stepCard, step));
      
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn-inline-action btn-delete';
      deleteBtn.setAttribute('aria-label', 'Delete step');
      deleteBtn.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2.5" fill="none"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`;
      deleteBtn.addEventListener('click', () => deleteStep(index));
      
      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);
      layout.appendChild(actions);
      
      stepCard.appendChild(layout);
      timelineSteps.appendChild(stepCard);
    });

    // Update Progress Metrics
    completedCount.textContent = completed;
    totalCount.textContent = steps.length;
    const progressPercent = steps.length > 0 ? Math.round((completed / steps.length) * 100) : 0;
    progressBarFill.style.width = `${progressPercent}%`;
  }

  function showEditInline(index, cardNode, step) {
    // Check if edit form is already drawn
    if (cardNode.querySelector('.step-edit-form')) return;

    // Hide the layout container
    const layout = cardNode.querySelector('.step-layout');
    layout.classList.add('hidden');

    const editForm = document.createElement('div');
    editForm.className = 'step-edit-form';
    editForm.innerHTML = `
      <h3 style="font-size: 1rem; margin-bottom: 0.75rem;">Edit Step</h3>
      <div class="form-row">
        <div class="form-group col-4">
          <label class="form-label" style="font-size: 0.8rem;">Time/Phase</label>
          <input type="text" class="form-control edit-time" value="${step.time}" required>
        </div>
        <div class="form-group col-8">
          <label class="form-label" style="font-size: 0.8rem;">Task Title</label>
          <input type="text" class="form-control edit-task" value="${step.task}" required>
        </div>
      </div>
      <div class="form-group" style="margin-top: 0.5rem;">
        <label class="form-label" style="font-size: 0.8rem;">Details</label>
        <textarea class="form-control edit-details" rows="2">${step.details || ''}</textarea>
      </div>
      <div class="form-group" style="margin-top: 0.5rem;">
        <label class="form-label" style="font-size: 0.8rem;">Timer duration (minutes, empty if none)</label>
        <input type="number" class="form-control edit-timer" min="0" value="${step.timer ? Math.round(step.timer / 60) : ''}">
      </div>
      <div class="form-actions" style="display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 0.75rem;">
        <button class="btn btn-secondary btn-small btn-cancel-edit">Cancel</button>
        <button class="btn btn-primary btn-small btn-save-edit">Save</button>
      </div>
    `;

    // Add buttons logic
    editForm.querySelector('.btn-cancel-edit').addEventListener('click', () => {
      editForm.remove();
      layout.classList.remove('hidden');
    });

    editForm.querySelector('.btn-save-edit').addEventListener('click', () => {
      const timeVal = editForm.querySelector('.edit-time').value.trim();
      const taskVal = editForm.querySelector('.edit-task').value.trim();
      const detailsVal = editForm.querySelector('.edit-details').value.trim();
      const timerMin = parseFloat(editForm.querySelector('.edit-timer').value);

      if (!timeVal || !taskVal) {
        alert("Time and Task title are required fields.");
        return;
      }

      // Update state
      step.time = timeVal;
      step.task = taskVal;
      step.details = detailsVal;
      
      if (!isNaN(timerMin) && timerMin > 0) {
        step.timer = Math.round(timerMin * 60);
      } else {
        step.timer = null;
        // Kill running interval if existed
        if (state.timerIntervals[index]) {
          clearInterval(state.timerIntervals[index]);
          delete state.timerIntervals[index];
        }
      }

      saveState();
      renderTimeline();
    });

    cardNode.appendChild(editForm);
  }

  // --- 6. Timer Actions & Rendering ---

  function createTimerWidget(index, initialSeconds) {
    // Track total time for progress ratio
    if (!state.timerTotals[index]) {
      state.timerTotals[index] = initialSeconds;
    }
    
    // Set current remaining state if not already active
    if (state.timers[index] === undefined) {
      state.timers[index] = initialSeconds;
    }

    const currentSeconds = state.timers[index];
    
    const wrapper = document.createElement('div');
    wrapper.className = 'step-timer-wrapper';
    wrapper.id = `timer-wrapper-${index}`;

    // Add states for active styling
    if (state.timerIntervals[index]) {
      wrapper.classList.add('running');
    }
    if (currentSeconds <= 0) {
      wrapper.classList.add('finished');
    }

    // Build Circular SVG Timer
    // Circumference = 2 * PI * r = 2 * 3.14159 * 18 = 113.1
    const totalCircumference = 113.1;
    const initialRatio = currentSeconds / state.timerTotals[index];
    const offset = totalCircumference - (initialRatio * totalCircumference);

    const visual = document.createElement('div');
    visual.className = 'timer-visual';
    visual.innerHTML = `
      <svg class="timer-ring-svg">
        <circle class="timer-ring-bg" cx="22" cy="22" r="18" fill="transparent" stroke-width="3"></circle>
        <circle id="timer-progress-${index}" class="timer-ring-progress" cx="22" cy="22" r="18" fill="transparent" stroke-width="3" 
          stroke-dasharray="${totalCircumference}" stroke-dashoffset="${offset}"></circle>
      </svg>
      <span id="timer-text-${index}" class="timer-time-display">${formatTime(currentSeconds)}</span>
    `;

    // Controls
    const controls = document.createElement('div');
    controls.className = 'timer-controls';

    const isRunning = !!state.timerIntervals[index];
    
    const playPauseBtn = document.createElement('button');
    playPauseBtn.className = 'timer-btn';
    playPauseBtn.setAttribute('aria-label', isRunning ? 'Pause timer' : 'Start timer');
    playPauseBtn.innerHTML = isRunning 
      ? `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="4" width="4" height="16"></rect><rect x="16" y="4" width="4" height="16"></rect></svg>`
      : `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21"></polygon></svg>`;
    
    playPauseBtn.addEventListener('click', () => {
      if (state.timerIntervals[index]) {
        pauseTimer(index);
      } else {
        startTimer(index);
      }
    });

    const resetBtn = document.createElement('button');
    resetBtn.className = 'timer-btn';
    resetBtn.setAttribute('aria-label', 'Reset timer');
    resetBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M23 4v6h-6M1 20v-6h6"></path><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>`;
    resetBtn.addEventListener('click', () => {
      resetTimer(index, state.timerTotals[index]);
    });

    controls.appendChild(playPauseBtn);
    controls.appendChild(resetBtn);

    wrapper.appendChild(visual);
    wrapper.appendChild(controls);
    
    return wrapper;
  }

  function startTimer(index) {
    if (state.timerIntervals[index]) return;
    
    // Clear alarm visual state if restarting
    const wrapper = document.getElementById(`timer-wrapper-${index}`);
    if (wrapper) {
      wrapper.classList.remove('finished');
      wrapper.classList.add('running');
    }

    // Request notification permission if not asked
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    state.timerIntervals[index] = setInterval(() => {
      if (state.timers[index] > 0) {
        state.timers[index]--;
        updateTimerDisplay(index);
      } else {
        // Alarm triggers!
        clearInterval(state.timerIntervals[index]);
        delete state.timerIntervals[index];
        triggerAlarm(index);
      }
    }, 1000);

    renderTimeline(); // redraw to update icons
  }

  function pauseTimer(index) {
    if (!state.timerIntervals[index]) return;
    clearInterval(state.timerIntervals[index]);
    delete state.timerIntervals[index];
    
    const wrapper = document.getElementById(`timer-wrapper-${index}`);
    if (wrapper) {
      wrapper.classList.remove('running');
    }
    
    renderTimeline();
  }

  function resetTimer(index, totalSeconds) {
    pauseTimer(index);
    state.timers[index] = totalSeconds;
    
    const wrapper = document.getElementById(`timer-wrapper-${index}`);
    if (wrapper) {
      wrapper.classList.remove('finished');
      wrapper.classList.remove('running');
    }

    // Stop recurring alarm interval if exists
    if (state.timers[`alarm-${index}`]) {
      clearInterval(state.timers[`alarm-${index}`]);
      delete state.timers[`alarm-${index}`];
    }

    renderTimeline();
  }

  function updateTimerDisplay(index) {
    const textNode = document.getElementById(`timer-text-${index}`);
    const progressNode = document.getElementById(`timer-progress-${index}`);
    const seconds = state.timers[index];
    const total = state.timerTotals[index];
    
    if (textNode) {
      textNode.textContent = formatTime(seconds);
    }
    
    if (progressNode && total > 0) {
      const totalCircumference = 113.1;
      const ratio = seconds / total;
      const offset = totalCircumference - (ratio * totalCircumference);
      progressNode.style.strokeDashoffset = offset;
    }
  }

  function triggerAlarm(index) {
    const wrapper = document.getElementById(`timer-wrapper-${index}`);
    if (wrapper) {
      wrapper.classList.remove('running');
      wrapper.classList.add('finished');
      updateTimerDisplay(index);
    }

    // Play initial alarm sound
    playAlarmBeep();

    // Trigger local push notification
    if (Notification.permission === 'granted' && state.currentRecipe) {
      new Notification(`ChefFlow: Timer Done!`, {
        body: `Time to finish step: "${state.currentRecipe.schedule[index].task}"`,
        icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%232cccc" stroke-width="2.5"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>'
      });
    }

    // Set recurring chime alarm every 5 seconds until reset
    if (!state.timers[`alarm-${index}`]) {
      state.timers[`alarm-${index}`] = setInterval(() => {
        playAlarmBeep();
      }, 5000);
    }
  }

  // Synthesis melody chime using standard Web Audio API
  function playAlarmBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const now = ctx.currentTime;
      
      const playTone = (freq, start, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.25, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration);
      };
      
      // Beautiful chime chime: E5 -> G5 -> C6
      playTone(659.25, now, 0.3);        // E5
      playTone(783.99, now + 0.12, 0.3); // G5
      playTone(1046.50, now + 0.24, 0.5); // C6
    } catch (err) {
      console.warn("Audio Context failed to initialize (usually due to lack of user gesture)", err);
    }
  }

  // Formatting seconds: mm:ss or mm
  function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  // --- 7. Timeline State Updators ---

  function toggleStepCompleted(index) {
    if (!state.currentRecipe || !state.currentRecipe.schedule[index]) return;
    
    state.currentRecipe.schedule[index].completed = !state.currentRecipe.schedule[index].completed;
    
    // Auto-pause timer if marked completed
    if (state.currentRecipe.schedule[index].completed) {
      pauseTimer(index);
    }

    saveState();
    renderTimeline();
  }

  function deleteStep(index) {
    if (!state.currentRecipe || !state.currentRecipe.schedule) return;
    
    if (confirm("Are you sure you want to delete this step from your cooking timeline?")) {
      // Clear timers associated
      resetTimer(index, 0);
      
      state.currentRecipe.schedule.splice(index, 1);
      
      // Re-map running timers and keys to avoid indexing offset issues
      const oldTimers = { ...state.timers };
      const oldTotals = { ...state.timerTotals };
      state.timers = {};
      state.timerTotals = {};
      
      state.currentRecipe.schedule.forEach((_, newIdx) => {
        const oldIdx = newIdx >= index ? newIdx + 1 : newIdx;
        if (oldTimers[oldIdx] !== undefined) {
          state.timers[newIdx] = oldTimers[oldIdx];
          state.timerTotals[newIdx] = oldTotals[oldIdx];
        }
      });

      saveState();
      renderTimeline();
    }
  }

  function clearAllIntervals() {
    Object.keys(state.timerIntervals).forEach(key => {
      clearInterval(state.timerIntervals[key]);
      delete state.timerIntervals[key];
    });
    
    // Clear recurring alarms
    Object.keys(state.timers).forEach(key => {
      if (key.toString().startsWith('alarm-')) {
        clearInterval(state.timers[key]);
        delete state.timers[key];
      }
    });
  }

  function saveState() {
    if (state.currentRecipe) {
      localStorage.setItem('chef_flow_active_recipe', JSON.stringify(state.currentRecipe));
    } else {
      localStorage.removeItem('chef_flow_active_recipe');
    }
  }

  // --- 8. Gemini API Endpoint REST Caller ---

  async function fetchRecipeFromGemini(busyness, timeVal, diet, ingredients, mood) {
    const promptText = `
You are a highly efficient professional chef. Create a highly detailed, step-by-step cooking schedule and recipe tailored for a person with the following conditions:
- Today's schedule constraints: Busyness level is "${busyness}". Available cooking time window is ${timeVal} minutes max.
- Dietary restriction / Preference: "${diet}".
- Ingredients on hand in the fridge/pantry (they MUST be prioritized in the dish): ${ingredients || "None specified, choose standard fridge items"}.
- Desired craving / cooking mood: ${mood || "Quick, tasty, comfort food"}.

Organize the timeline tasks logically:
1. Squeeze prep work (Mise en Place) into short, dedicated windows.
2. If there are baking or boiling phases, outline tasks the user can perform PASSIVELY while waiting (e.g. washing mixing bowls, setting plates, preparing sauces).
3. Timers: Identify specific timing bounds (e.g., sear for 3 minutes, simmer for 10 minutes) and specify the exact duration in seconds in the JSON metadata.

Your response MUST be a single, valid JSON object, without any surrounding markdown codeblocks (no \`\`\`json). The JSON structure MUST exactly adhere to the following schema:
{
  "mealName": "Name of the meal",
  "description": "Short description explaining why this fits their busy day and ingredients",
  "totalPrepTime": "e.g. 10 mins",
  "totalCookTime": "e.g. 20 mins",
  "difficulty": "Easy, Medium, or Hard",
  "fridgeCheck": ["Array of ingredients from user's list that you successfully incorporated"],
  "shoppingList": ["Items the user needs to purchase that they might not have"],
  "schedule": [
    {
      "time": "e.g. Minutes 0-5",
      "task": "Quick label, e.g. Chop vegetables",
      "details": "Detail explanation: Chop the onions, zucchini, and press garlic. Keep them separated.",
      "timer": 300
    }
  ]
}

Ensure all steps in the schedule are sequential and fit strictly within the ${timeVal} minutes cooking window. Verify that the "timer" fields are integer seconds.
`;

    // REST call client-side
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${state.apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: promptText
          }]
        }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              mealName: { type: "STRING" },
              description: { type: "STRING" },
              totalPrepTime: { type: "STRING" },
              totalCookTime: { type: "STRING" },
              difficulty: { type: "STRING" },
              fridgeCheck: {
                type: "ARRAY",
                items: { type: "STRING" }
              },
              shoppingList: {
                type: "ARRAY",
                items: { type: "STRING" }
              },
              schedule: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    time: { type: "STRING" },
                    task: { type: "STRING" },
                    details: { type: "STRING" },
                    timer: { type: "INTEGER" } // optional timer in seconds
                  },
                  required: ["time", "task", "details"]
                }
              }
            },
            required: ["mealName", "description", "totalPrepTime", "totalCookTime", "difficulty", "schedule"]
          }
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error (Status ${response.status}): ${errText}`);
    }

    const data = await response.json();
    
    // Parse the generated JSON response
    if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts[0]) {
      const responseText = data.candidates[0].content.parts[0].text;
      
      try {
        const recipeObj = JSON.parse(responseText);
        // Ensure steps have complete statuses initialized
        if (recipeObj.schedule) {
          recipeObj.schedule.forEach(step => step.completed = false);
        }
        return recipeObj;
      } catch (parseErr) {
        console.error("Failed to parse Gemini output text:", responseText, parseErr);
        throw new Error("Gemini AI did not return a valid JSON structure. Try again or check your inputs.");
      }
    } else {
      throw new Error("No output content generated from the Gemini model.");
    }
  }

});
