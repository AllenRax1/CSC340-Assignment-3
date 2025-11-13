//This is the Event Listener for DOM 
document.addEventListener('DOMContentLoaded', () => {
  const detailsContainer = document.querySelector('#reptile-details');
  const gallery = document.querySelector('.gallery');

  const createForm = document.querySelector('#create-form');
  const updateForm = document.querySelector('#update-form');
  const searchInput = document.querySelector('.search-bar');

if (detailsContainer) {
  initDetailsPage(detailsContainer);
} else if (gallery) {
    fetchAllReptiles();
    if (searchInput) {
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const q = searchInput.value.trim();
          if (q === '') fetchAllReptiles();
          else fetchReptilesByName(q);
        }
      });
    }
  }

  if (createForm) setupForm(createForm);

  if (updateForm) initUpdateForm(updateForm);
});

//the function used for the details page to get one reptile by id
function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}


//This is the function for the update form.
async function initUpdateForm(form) {
  const id = getQueryParam('id');
  if (!id) {
    alert('No id provided for update.');
    return;
  }

  try {
    const res = await fetch(`/reptiles/${encodeURIComponent(id)}`);
    if (!res.ok) {
      const text = await res.text().catch(()=>'');
      throw new Error(`${res.status} ${res.statusText} ${text}`);
    }
    const reptile = await res.json();
    if (!reptile) {
      alert('Reptile not found.');
      return;
    }
    form.elements['name'].value = reptile.name || '';
    form.elements['species'].value = reptile.species || '';
    form.elements['age'].value = reptile.age != null ? reptile.age : '';
    form.elements['description'].value = reptile.description || '';
  } catch (err) {
    console.error('Failed to load reptile for editing:', err);
    alert('Failed to load reptile for editing — see console.');
    return;
  }

  //this is the event listener for the submit button for the update form.
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      name: form.elements['name'] ? form.elements['name'].value.trim() : '',
      species: form.elements['species'] ? form.elements['species'].value.trim() : '',
      description: form.elements['description'] ? form.elements['description'].value.trim() : '',
      age: form.elements['age'] && form.elements['age'].value !== '' ? parseFloat(form.elements['age'].value) : 0
    };

    try {
      const res = await fetch(`/reptiles/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const text = await res.text().catch(()=>'');
        throw new Error(`${res.status} ${res.statusText} ${text}`);
      }
      window.location.href = `details.html?id=${encodeURIComponent(id)}`;
    } catch (err) {
      console.error('Error updating reptile:', err);
      alert('Failed to update reptile. See console for details.');
    }
  }, { once: true });
}




async function initDetailsPage(container) {
  while (container.firstChild) container.removeChild(container.firstChild);
  const id = getQueryParam('id');
  if (!id) {
    const p = document.createElement('p');
    p.textContent = 'No reptile id specified.';
    container.appendChild(p);
    return;
  }

  try {
    const res = await fetch(`/reptiles/${encodeURIComponent(id)}`);
    if (!res.ok) {
      const p = document.createElement('p');
      p.textContent = `Error loading reptile: ${res.status} ${res.statusText}`;
      container.appendChild(p);
      return;
    }
    const reptile = await res.json();
    if (!reptile) {
      const p = document.createElement('p');
      p.textContent = 'Reptile not found.';
      container.appendChild(p);
      return;
    }

  const box = document.createElement('div');
    box.id = 'box';

    const img = document.createElement('img');
    img.src = 'images/Turtle.jpg';
    img.alt = reptile.name || 'reptile image';
    box.appendChild(img);

    const h4 = document.createElement('h4');
    h4.textContent = reptile.name || '';
    box.appendChild(h4);

    const p = document.createElement('p');
    p.textContent = reptile.description || '';
    box.appendChild(p);
    
    const meta = document.createElement('p');
    meta.textContent = `Species: ${reptile.species || 'unknown'} — Age: ${reptile.age != null ? reptile.age : 'unknown'}`;
    box.appendChild(meta);

    container.appendChild(box);

    const editLink = document.createElement('a');
    editLink.href = `animal-update-form.html?id=${encodeURIComponent(reptile.reptileId)}`;
    editLink.textContent = 'Edit';
    editLink.className = 'details-button';
    container.appendChild(editLink);
  } catch (err) {
    console.error('Error loading details:', err);
    const p = document.createElement('p');
    p.textContent = 'Error loading reptile details.';
    container.appendChild(p);
  }
}

async function fetchAllReptiles() {
  try {
    const res = await fetch('/reptiles');
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const data = await res.json();
    renderGallery(Array.isArray(data) ? data : []);
  } catch (err) {
    console.error('Error fetching reptiles:', err);
    renderGallery([]);
  }
}
//this fetches all reptiles by name
async function fetchReptilesByName(key) {
  try {
    const url = `/reptiles/name?key=${encodeURIComponent(key)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const data = await res.json();
    renderGallery(Array.isArray(data) ? data : []);
  } catch (err) {
    console.error('Error searching reptiles:', err);
    renderGallery([]);
  }
}

//this function creates HTML elements for the gallery
function renderGallery(reptiles) {
  const gallery = document.querySelector('.gallery');
  if (!gallery) return;

  while (gallery.firstChild) gallery.removeChild(gallery.firstChild);

  if (!reptiles || reptiles.length === 0) {
    const p = document.createElement('p');
    p.textContent = 'No reptiles found.';
    gallery.appendChild(p);
    return;
  }

  reptiles.forEach(reptile => {
    const box = document.createElement('div');
    box.id = 'box';

    const img = document.createElement('img');
    img.src = 'images/Turtle.jpg';
    img.alt = reptile.name || 'reptile image';
    box.appendChild(img);

    const h4 = document.createElement('h4');
    h4.textContent = reptile.name || '';
    box.appendChild(h4);

    const p = document.createElement('p');
    p.textContent = reptile.description || '';
    box.appendChild(p);

    // new view details button
    const viewButton = document.createElement('button');
    viewButton.className = 'details-button';
    viewButton.textContent = 'View Details';

    if (reptile.reptileId != null) {
      viewButton.onclick = () => {
        window.location.href = `details.html?id=${encodeURIComponent(reptile.reptileId)}`;
      };
    } else {
      viewButton.onclick = () => {
        window.location.href = 'details.html';
      };
    }
    box.appendChild(viewButton);

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'details-button';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', () => {
      if (reptile.reptileId == null) return;
      if (!confirm(`Delete "${reptile.name}"?`)) return;
      deleteReptile(reptile.reptileId);
    });
    box.appendChild(deleteButton);

    gallery.appendChild(box);
  });
}

async function deleteReptile(id) {
  try {
    const res = await fetch(`/reptiles/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    await fetchAllReptiles();
  } catch (err) {
    console.error('Error deleting reptile:', err);
  }
}

function setupForm(form) {
  const nameEl = form.elements['name'];
  const speciesEl = form.elements['species'];
  const ageEl = form.elements['age'];
  const descEl = form.elements['description'];

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const payload = {
      name: nameEl ? nameEl.value.trim() : '',
      species: speciesEl ? speciesEl.value.trim() : '',
      description: descEl ? descEl.value.trim() : '',
      age: ageEl && ageEl.value !== '' ? parseFloat(ageEl.value) : 0
    };

    try {
      const res = await fetch('/reptiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`${res.status} ${res.statusText} ${text}`);
      }
      const created = await res.json().catch(() => null);
      form.reset();
      if (created && created.reptileId != null) {
        window.location.href = `details.html?id=${encodeURIComponent(created.reptileId)}`;
      } else {
        window.location.href = 'index.html';
      }
    } catch (err) {
      console.error('Error adding reptile:', err);
      alert('Failed to add reptile. See console for details.');
    }
  });
}
