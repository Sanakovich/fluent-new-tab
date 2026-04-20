// Configuration

const DEFAULT_LINKS = [
  { title: 'Gmail', url: 'https://mail.google.com', icon: '📧' },
  { title: 'YouTube', url: 'https://youtube.com', icon: '📺' },
  { title: 'Drive', url: 'https://drive.google.com', icon: '☁️' },
  { title: 'Github', url: 'https://github.com', icon: '🔧' },
  { title: 'ChatGPT', url: 'https://chatgpt.com', icon: '🤖' }
];

const WALLPAPER_GALLERY = [
  { name: 'Mountain Peak', url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920', thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300' },
  { name: 'Ocean Sunset', url: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=1920', thumbnail: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=300' },
  { name: 'Forest Path', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1920', thumbnail: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300' },
  { name: 'Aurora Borealis', url: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1920', thumbnail: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=300' },
  { name: 'Desert Dunes', url: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1920', thumbnail: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=300' },
  { name: 'City Night', url: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=1920', thumbnail: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=300' },
  { name: 'Lavender Field', url: 'https://images.unsplash.com/photo-1498307833015-e7b400441eb8?w=1920', thumbnail: 'https://images.unsplash.com/photo-1498307833015-e7b400441eb8?w=300' },
  { name: 'Starry Night', url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1920', thumbnail: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=300' },
  { name: 'Cherry Blossom', url: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?w=1920', thumbnail: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?w=300' },
  { name: 'Tropical Beach', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920', thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300' },
  { name: 'Snow Mountain', url: 'https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=1920', thumbnail: 'https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=300' },
  { name: 'Autumn Forest', url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1920', thumbnail: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=300' },
  { name: 'Abstract Colors', url: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=1920', thumbnail: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=300' },
  { name: 'Minimal Gray', url: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=1920', thumbnail: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=300' },
  { name: 'Gradient Purple', url: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1920', thumbnail: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=300' }
];

let settings = {
  backgroundUrl: '',
  backgroundType: 'cover',
  clockFormat: '24',
  showSeconds: false, // Show seconds in clock
  quickLinks: [],
  customWallpapers: [], // User-defined wallpapers
  logoDevApiKey: '', // Logo.dev API key for high-quality icons
  theme: 'light', // Light or dark theme
  searchEngine: 'google', // google, bing, or custom
  customSearchUrl: '', // Custom search engine URL
  clockFont: 'segoe-ui' // segoe-ui, inter, or ibm-plex-mono
};

// Initialization
document.addEventListener('DOMContentLoaded', async () => {
  await loadSettings();
  initTheme();
  applyClockFont();
  initClock();
  initQuickLinks();
  enableDragAndDrop();
  initSearchBar();
  initSettings();
  initWallpaperGallery();
  applyBackground();

  // Open settings if URL has #settings hash (from popup)
  if (window.location.hash === '#settings') {
    document.getElementById('settings-panel').classList.remove('hidden');
  }

  // ESC key closes the modal box
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal, .settings-panel').forEach(el => {
        el.classList.add('hidden');
        if (el.classList.contains('modal')) el.remove();
      });
    }
  });
});

//Load settings
async function loadSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(['settings'], (result) => {
      if (result.settings) {
        settings = { ...settings, ...result.settings };
        
        // MIGRATION: Convert old flat array to new categorized format
        if (Array.isArray(settings.quickLinks) && settings.quickLinks.length > 0) {
          if (!settings.quickLinks[0].links) {
            // Old format detected: [ { title, url, icon }, ... ]
            // Convert to: [ { category: "...", links: [...] } ]
            settings.quickLinks = [{
              category: "General",
              links: settings.quickLinks
            }];
            saveSettings();
          }
        }
      } else {
        // First time user - use DEFAULT_LINKS
        settings.quickLinks = DEFAULT_LINKS;
        saveSettings();
      }
      resolve();
    });
  });
}

//save settings
function saveSettings() {
  chrome.storage.sync.set({ settings });
}

//clock
function initClock() {
  const clockEl = document.getElementById('clock');
  const dateEl = document.getElementById('date');
  
  function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const timeStr = settings.showSeconds ? `${minutes}:${seconds}` : minutes;
    
    if (settings.clockFormat === '12') {
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      clockEl.textContent = `${hours}:${timeStr} ${ampm}`;
    } else {
      clockEl.textContent = `${hours.toString().padStart(2, '0')}:${timeStr}`;
    }
    
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateEl.textContent = now.toLocaleDateString('en-US', options);
  }
  
  updateClock();
  setInterval(updateClock, 1000);
}

// Quick links
function initQuickLinks() {
  const container = document.getElementById('quick-links');
  const addBtn = document.getElementById('add-link-btn');
  
  function renderLinks() {
    container.innerHTML = '';
    
    // Guard: ensure quickLinks is an array
    if (!Array.isArray(settings.quickLinks)) {
      settings.quickLinks = [];
    }
    
    settings.quickLinks.forEach((group, categoryIndex) => {
      // Guard: skip empty or invalid categories
      if (!group.links || group.links.length === 0) {
        return;
      }
      
      // Render category header with rename button
      const categoryHeaderDiv = document.createElement('div');
      categoryHeaderDiv.className = 'category-header-wrapper';
      
      const categoryHeader = document.createElement('div');
      categoryHeader.className = 'category-header';
      categoryHeader.textContent = group.category;
      
      const renameBtn = document.createElement('button');
      renameBtn.className = 'category-rename';
      renameBtn.textContent = '⚙️';
      renameBtn.title = 'Rename category';
      renameBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        showRenameCategoryDialog(group, categoryIndex);
      };
      
      categoryHeaderDiv.appendChild(categoryHeader);
      categoryHeaderDiv.appendChild(renameBtn);
      container.appendChild(categoryHeaderDiv);
      
      // Render links in this category
      group.links.forEach((link, linkIndex) => {
        const linkEl = createLinkElement(link, categoryIndex, linkIndex);
        container.appendChild(linkEl);
      });
    });
  }
  
  function createLinkElement(link, categoryIndex, linkIndex) {
    const div = document.createElement('a');
    div.className = 'link-item';
    div.href = link.url;
    div.target = '_self';
    div.dataset.categoryIndex = categoryIndex;
    div.dataset.linkIndex = linkIndex;
    div.draggable = true;
    
    const icon = document.createElement('div');
    icon.className = 'link-icon';
    
    if (link.icon.startsWith('http')) {
      const img = document.createElement('img');
      img.src = link.icon;
      img.alt = link.title;
      img.onerror = () => {
        img.src = `https://www.google.com/s2/favicons?domain=${link.url}&sz=256`;
      };
      icon.appendChild(img);
    } else {
      icon.textContent = link.icon;
    }
    
    const title = document.createElement('div');
    title.className = 'link-title';
    title.textContent = link.title;
    
    const removeBtn = document.createElement('button');
    removeBtn.className = 'link-remove';
    removeBtn.textContent = '×';
    removeBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (confirm('Remove this link?')) {
        // Remove link from its category
        settings.quickLinks[categoryIndex].links.splice(linkIndex, 1);
        
        // Cleanup: Remove category if empty
        if (settings.quickLinks[categoryIndex].links.length === 0) {
          settings.quickLinks.splice(categoryIndex, 1);
        }
        
        // Paired mutation: save, then render
        saveSettings();
        renderLinks();
      }
    };
    
    const editBtn = document.createElement('button');
    editBtn.className = 'link-edit';
    editBtn.textContent = '✎';
    editBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      // Pass both indices + link object
      showEditLinkDialog(link, categoryIndex, linkIndex);
    };
    
    div.appendChild(removeBtn);
    div.appendChild(editBtn);
    div.appendChild(icon);
    div.appendChild(title);
    
    return div;
  }
  
  addBtn.addEventListener('click', () => {
    showAddLinkDialog();
  });

  const addCategoryBtn = document.getElementById('add-category-btn');
  addCategoryBtn.addEventListener('click', () => {
    showAddCategoryDialog();
  });
  
  function showEditLinkDialog(link, categoryIndex, linkIndex) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    
    // Determine current icon type
    let currentIconType = 'auto';
    let currentIconValue = '';
    
    if (link.icon.startsWith('http') && !link.icon.includes('favicons')) {
      currentIconType = 'url';
      currentIconValue = link.icon;
    } else if (!link.icon.startsWith('http')) {
      currentIconType = 'emoji';
      currentIconValue = link.icon;
    }
    
    // Build category dropdown options
    let categoryOptionsHtml = '';
    settings.quickLinks.forEach((cat, i) => {
      categoryOptionsHtml += `<option value="${i}">${cat.category}</option>`;
    });
    
    modal.innerHTML = `
      <div class="modal-content">
        <h3>Edit Site</h3>
        <div class="form-group">
          <label>Site Name:</label>
          <input type="text" id="link-title" autocomplete="off">
        </div>
        <div class="form-group">
          <label>URL:</label>
          <input type="url" id="link-url" autocomplete="off">
        </div>
        <div class="form-group">
          <label>Category:</label>
          <select id="category-select">
            ${categoryOptionsHtml}
          </select>
        </div>
        <div class="form-group">
          <label>Icon Type:</label>
          <select id="icon-type">
            <option value="auto">Auto (Favicon)</option>
            <option value="emoji">Emoji</option>
            <option value="url">Custom URL</option>
          </select>
        </div>
        <div class="form-group" id="icon-input-group" style="display: none;">
          <label id="icon-label">Icon:</label>
          <input type="text" id="link-icon" placeholder="🌐 or https://..." autocomplete="off">
        </div>
        <div class="icon-preview" id="icon-preview"></div>
        <div class="modal-buttons">
          <button class="btn-primary" id="save-link-btn">Save Changes</button>
          <button class="btn-secondary" id="cancel-link-btn">Cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const titleInput = document.getElementById('link-title');
    const urlInput = document.getElementById('link-url');
    const categorySelect = document.getElementById('category-select');
    const iconType = document.getElementById('icon-type');
    const iconInput = document.getElementById('link-icon');
    const iconInputGroup = document.getElementById('icon-input-group');
    const iconLabel = document.getElementById('icon-label');
    const iconPreview = document.getElementById('icon-preview');
    const saveBtn = document.getElementById('save-link-btn');
    const cancelBtn = document.getElementById('cancel-link-btn');

    // Set initial values
    titleInput.value = link.title;
    urlInput.value = link.url;
    categorySelect.value = categoryIndex;
    iconType.value = currentIconType;
    iconInput.value = currentIconValue;
    if (currentIconType !== 'auto') {
      iconInputGroup.style.display = 'block';
      iconLabel.textContent = currentIconType === 'emoji' ? 'Emoji:' : 'Icon URL:';
    }

    titleInput.focus();
    titleInput.select();
    updateIconPreview();
    
    iconType.addEventListener('change', () => {
      if (iconType.value === 'auto') {
        iconInputGroup.style.display = 'none';
        iconInput.value = '';
      } else {
        iconInputGroup.style.display = 'block';
        iconLabel.textContent = iconType.value === 'emoji' ? 'Emoji:' : 'Icon URL:';
        iconInput.placeholder = iconType.value === 'emoji' ? '🌐' : 'https://...';
      }
      updateIconPreview();
    });
    
    function updateIconPreview() {
      const url = urlInput.value.trim();
      const type = iconType.value;
      const icon = iconInput.value.trim();

      iconPreview.textContent = '';
      if (type === 'auto' && url) {
        const domain = url.replace(/^https?:\/\//, '').split('/')[0];
        const img = document.createElement('img');
        if (settings.logoDevApiKey) {
          img.src = `https://img.logo.dev/${encodeURIComponent(domain)}?token=${settings.logoDevApiKey}&size=256&format=png&retina=true`;
        } else {
          img.src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=256`;
        }
        img.alt = 'Preview';
        iconPreview.appendChild(img);
      } else if (type === 'emoji' && icon) {
        const div = document.createElement('div');
        div.className = 'emoji-preview';
        div.textContent = icon;
        iconPreview.appendChild(div);
      } else if (type === 'url' && icon) {
        const img = document.createElement('img');
        img.src = icon;
        img.alt = 'Preview';
        img.onerror = () => { img.src = 'https://via.placeholder.com/64?text=Error'; };
        iconPreview.appendChild(img);
      }
    }

    urlInput.addEventListener('input', updateIconPreview);
    iconInput.addEventListener('input', updateIconPreview);

    saveBtn.addEventListener('click', () => {
      const title = titleInput.value.trim();
      const url = urlInput.value.trim();
      const newCategoryIndex = parseInt(categorySelect.value) || 0;

      if (!title || !url) {
        alert('Please enter both site name and URL');
        return;
      }

      const fullUrl = url.startsWith('http') ? url : 'https://' + url;
      
      // DUPLICATE CHECK: Allow if URL unchanged, otherwise check all categories
      const urlUnchanged = fullUrl === link.url;
      if (!urlUnchanged) {
        const exists = settings.quickLinks.some(cat =>
          cat.links.some(l => l.url === fullUrl)
        );
        if (exists) {
          alert('This link already exists');
          return;
        }
      }

      const domain = fullUrl.replace(/^https?:\/\//, '').split('/')[0];
      const type = iconType.value;

      let iconValue;
      if (type === 'auto') {
        if (settings.logoDevApiKey) {
          iconValue = `https://img.logo.dev/${domain}?token=${settings.logoDevApiKey}&size=256&format=png&retina=true`;
        } else {
          iconValue = `https://www.google.com/s2/favicons?domain=${domain}&sz=256`;
        }
      } else if (type === 'emoji') {
        iconValue = iconInput.value.trim() || '🌐';
      } else {
        iconValue = iconInput.value.trim() || `https://www.google.com/s2/favicons?domain=${domain}&sz=256`;
      }

      const updatedLink = { title, url: fullUrl, icon: iconValue };

      // SAFE CATEGORY MOVE: remove first, then add if category changed
      if (categoryIndex === newCategoryIndex) {
        // Same category: just update
        settings.quickLinks[categoryIndex].links[linkIndex] = updatedLink;
      } else {
        // Different category: remove from old, add to new
        const movedLink = settings.quickLinks[categoryIndex].links.splice(linkIndex, 1)[0];
        settings.quickLinks[newCategoryIndex].links.push(updatedLink);
        
        // Cleanup: Remove old category if now empty
        if (settings.quickLinks[categoryIndex].links.length === 0) {
          settings.quickLinks.splice(categoryIndex, 1);
        }
      }

      // Paired mutation: save, then render
      saveSettings();
      renderLinks();
      modal.remove();
    });

    cancelBtn.addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });

    [titleInput, urlInput, iconInput].forEach(input => {
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveBtn.click();
      });
    });
  }

  function showAddLinkDialog() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    
    // Build category dropdown options
    let categoryOptionsHtml = '';
    settings.quickLinks.forEach((cat, i) => {
      categoryOptionsHtml += `<option value="${i}">${cat.category}</option>`;
    });
    
    modal.innerHTML = `
      <div class="modal-content">
        <h3>Add New Site</h3>
        <div class="form-group">
          <label>Site Name:</label>
          <input type="text" id="link-title" placeholder="e.g., YouTube" autocomplete="off">
        </div>
        <div class="form-group">
          <label>URL:</label>
          <input type="url" id="link-url" placeholder="https://example.com" autocomplete="off">
        </div>
        <div class="form-group">
          <label>Category:</label>
          <select id="category-select">
            ${categoryOptionsHtml}
          </select>
        </div>
        <div class="form-group">
          <label>Icon Type:</label>
          <select id="icon-type">
            <option value="auto">Auto (Favicon)</option>
            <option value="emoji">Emoji</option>
            <option value="url">Custom URL</option>
          </select>
        </div>
        <div class="form-group" id="icon-input-group" style="display: none;">
          <label id="icon-label">Icon:</label>
          <input type="text" id="link-icon" placeholder="🌐 or https://..." autocomplete="off">
        </div>
        <div class="icon-preview" id="icon-preview"></div>
        <div class="modal-buttons">
          <button class="btn-primary" id="save-link-btn">Add Site</button>
          <button class="btn-secondary" id="cancel-link-btn">Cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const titleInput = document.getElementById('link-title');
    const urlInput = document.getElementById('link-url');
    const categorySelect = document.getElementById('category-select');
    const iconType = document.getElementById('icon-type');
    const iconInput = document.getElementById('link-icon');
    const iconInputGroup = document.getElementById('icon-input-group');
    const iconLabel = document.getElementById('icon-label');
    const iconPreview = document.getElementById('icon-preview');
    const saveBtn = document.getElementById('save-link-btn');
    const cancelBtn = document.getElementById('cancel-link-btn');

    titleInput.focus();

    iconType.addEventListener('change', () => {
      if (iconType.value === 'auto') {
        iconInputGroup.style.display = 'none';
        updateIconPreview();
      } else {
        iconInputGroup.style.display = 'block';
        iconLabel.textContent = iconType.value === 'emoji' ? 'Emoji:' : 'Icon URL:';
        iconInput.placeholder = iconType.value === 'emoji' ? '🌐' : 'https://...';
        updateIconPreview();
      }
    });

    function updateIconPreview() {
      const url = urlInput.value.trim();
      const type = iconType.value;
      const icon = iconInput.value.trim();

      iconPreview.textContent = '';
      if (type === 'auto' && url) {
        const domain = url.replace(/^https?:\/\//, '').split('/')[0];
        const img = document.createElement('img');
        if (settings.logoDevApiKey) {
          img.src = `https://img.logo.dev/${encodeURIComponent(domain)}?token=${settings.logoDevApiKey}&size=256&format=png&retina=true`;
        } else {
          img.src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=256`;
        }
        img.alt = 'Preview';
        iconPreview.appendChild(img);
      } else if (type === 'emoji' && icon) {
        const div = document.createElement('div');
        div.className = 'emoji-preview';
        div.textContent = icon;
        iconPreview.appendChild(div);
      } else if (type === 'url' && icon) {
        const img = document.createElement('img');
        img.src = icon;
        img.alt = 'Preview';
        img.onerror = () => { img.src = 'https://via.placeholder.com/64?text=Error'; };
        iconPreview.appendChild(img);
      }
    }
    
    urlInput.addEventListener('input', updateIconPreview);
    iconInput.addEventListener('input', updateIconPreview);
    
    saveBtn.addEventListener('click', () => {
      const title = titleInput.value.trim();
      const url = urlInput.value.trim();
      const selectedIndex = parseInt(categorySelect.value) || 0;
      
      if (!title || !url) {
        alert('Please enter both site name and URL');
        return;
      }
      
      const fullUrl = url.startsWith('http') ? url : 'https://' + url;
      
      // DUPLICATE CHECK: across all categories
      const exists = settings.quickLinks.some(cat =>
        cat.links.some(l => l.url === fullUrl)
      );
      if (exists) {
        alert('This link already exists');
        return;
      }
      
      let iconValue;
      const type = iconType.value;
      const domain = fullUrl.replace(/^https?:\/\//, '').split('/')[0];
      
      if (type === 'auto') {
        if (settings.logoDevApiKey) {
          iconValue = `https://img.logo.dev/${domain}?token=${settings.logoDevApiKey}&size=256&format=png&retina=true`;
        } else {
          iconValue = `https://www.google.com/s2/favicons?domain=${domain}&sz=256`;
        }
      } else if (type === 'emoji') {
        iconValue = iconInput.value.trim() || '🌐';
      } else {
        iconValue = iconInput.value.trim() || `https://www.google.com/s2/favicons?domain=${domain}&sz=256`;
      }
      
      const newLink = { title, url: fullUrl, icon: iconValue };
      settings.quickLinks[selectedIndex].links.push(newLink);
      
      // Paired mutation: save, then render
      saveSettings();
      renderLinks();
      modal.remove();
    });
    
    cancelBtn.addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });
    
    [titleInput, urlInput, iconInput].forEach(input => {
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveBtn.click();
      });
    });
  }
  
  function showRenameCategoryDialog(category, categoryIndex) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    
    modal.innerHTML = `
      <div class="modal-content">
        <h3>Rename Category</h3>
        <div class="form-group">
          <label>Category Name:</label>
          <input type="text" id="category-name" autocomplete="off">
        </div>
        <div class="modal-buttons">
          <button class="btn-primary" id="save-category-btn">Save</button>
          <button class="btn-secondary" id="cancel-category-btn">Cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    
    const nameInput = document.getElementById('category-name');
    const saveBtn = document.getElementById('save-category-btn');
    const cancelBtn = document.getElementById('cancel-category-btn');
    
    nameInput.value = category.category;
    nameInput.focus();
    nameInput.select();
    
    saveBtn.addEventListener('click', () => {
      const newName = nameInput.value.trim();
      
      if (!newName) {
        alert('Category name cannot be empty');
        return;
      }
      
      // Check for duplicate names
      const nameExists = settings.quickLinks.some((cat, i) => 
        i !== categoryIndex && cat.category === newName
      );
      if (nameExists) {
        alert('A category with this name already exists');
        return;
      }
      
      // Update category name
      settings.quickLinks[categoryIndex].category = newName;
      
      // Paired mutation: save, then render
      saveSettings();
      renderLinks();
      modal.remove();
    });
    
    cancelBtn.addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });
    
    nameInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') saveBtn.click();
    });
  }
  
  function showAddCategoryDialog() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    
    modal.innerHTML = `
      <div class="modal-content">
        <h3>Add New Category</h3>
        <div class="form-group">
          <label>Category Name:</label>
          <input type="text" id="new-category-name" placeholder="e.g., Work, Social, Shopping" autocomplete="off">
        </div>
        <div class="modal-buttons">
          <button class="btn-primary" id="save-new-category-btn">Add Category</button>
          <button class="btn-secondary" id="cancel-new-category-btn">Cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    
    const nameInput = document.getElementById('new-category-name');
    const saveBtn = document.getElementById('save-new-category-btn');
    const cancelBtn = document.getElementById('cancel-new-category-btn');
    
    nameInput.focus();
    
    saveBtn.addEventListener('click', () => {
      const newName = nameInput.value.trim();
      
      if (!newName) {
        alert('Category name cannot be empty');
        return;
      }
      
      // Check for duplicate names
      const nameExists = settings.quickLinks.some(cat => cat.category === newName);
      if (nameExists) {
        alert('A category with this name already exists');
        return;
      }
      
      // Add new category with empty links array
      settings.quickLinks.push({
        category: newName,
        links: []
      });
      
      // Paired mutation: save, then render
      saveSettings();
      renderLinks();
      modal.remove();
    });
    
    cancelBtn.addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });
    
    nameInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') saveBtn.click();
    });
  }
  
  renderLinks();
}

//set up
function initSettings() {
  const settingsBtn = document.getElementById('settings-btn');
  const settingsPanel = document.getElementById('settings-panel');
  const closeSettings = document.getElementById('close-settings');
  const bgUrlInput = document.getElementById('bg-url-input');
  const saveBgBtn = document.getElementById('save-bg-btn');
  const bgTypeButtons = document.querySelectorAll('.bg-type-btn');
  const clockFormatCheckbox = document.getElementById('clock-format');
  const showSecondsCheckbox = document.getElementById('show-seconds-checkbox');
  const apiKeyInput = document.getElementById('logo-api-key');
  const resetBtn = document.getElementById('reset-btn');
  
  bgUrlInput.value = settings.backgroundUrl || '';
  bgTypeButtons.forEach(btn => {
    if (btn.dataset.type === (settings.backgroundType || 'cover')) {
      btn.classList.add('active');
    }
  });
  clockFormatCheckbox.checked = settings.clockFormat === '12';
  showSecondsCheckbox.checked = settings.showSeconds || false;
  apiKeyInput.value = settings.logoDevApiKey || '';
  
  settingsBtn.addEventListener('click', () => {
    settingsPanel.classList.toggle('hidden');
  });
  
  closeSettings.addEventListener('click', () => {
    settingsPanel.classList.add('hidden');
  });
  
  saveBgBtn.addEventListener('click', () => {
    settings.backgroundUrl = bgUrlInput.value;
    saveSettings();
    applyBackground();
  });
  
  bgTypeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      bgTypeButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      settings.backgroundType = btn.dataset.type;
      saveSettings();
      applyBackground();
    });
  });
  
  clockFormatCheckbox.addEventListener('change', () => {
    settings.clockFormat = clockFormatCheckbox.checked ? '12' : '24';
    saveSettings();
    initClock();
  });
  
  showSecondsCheckbox.addEventListener('change', () => {
    settings.showSeconds = showSecondsCheckbox.checked;
    saveSettings();
    initClock();
  });
  
  apiKeyInput.addEventListener('change', () => {
    settings.logoDevApiKey = apiKeyInput.value.trim();
    saveSettings();
  });
  
  resetBtn.addEventListener('click', () => {
    if (confirm('Reset all settings to default?')) {
      chrome.storage.sync.clear(() => {
        location.reload();
      });
    }
  });

  // Theme toggle button
  const themeToggleBtn = document.createElement('button');
  themeToggleBtn.className = 'btn-secondary';
  themeToggleBtn.textContent = settings.theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
  themeToggleBtn.style.marginTop = '8px';
  themeToggleBtn.onclick = () => {
    toggleTheme();
    themeToggleBtn.textContent = settings.theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
  };

  const settingsContent = document.querySelector('.settings-content');
  if (settingsContent) {
    settingsContent.appendChild(themeToggleBtn);
  }

  // Clock font selector
  const clockFontSelect = document.getElementById('clock-font-select');
  if (clockFontSelect) {
    clockFontSelect.value = settings.clockFont || 'segoe-ui';
    
    clockFontSelect.addEventListener('change', () => {
      settings.clockFont = clockFontSelect.value;
      saveSettings();
      applyClockFont();
    });
  }
}

//Wallpaper Gallery
function initWallpaperGallery() {
  const galleryBtn = document.getElementById('show-gallery-btn');
  
  galleryBtn.addEventListener('click', () => {
    showWallpaperGallery();
  });
}

function showWallpaperGallery() {
  const modal = document.createElement('div');
  modal.className = 'modal';
  
  modal.innerHTML = `
    <div class="modal-content gallery-modal">
      <div class="modal-header">
        <h3>Background Gallery</h3>
        <button class="close-btn" id="close-gallery">×</button>
      </div>
      <div class="custom-wallpaper-section">
        <input type="text" id="custom-wallpaper-url" placeholder="Enter image URL or paste image" class="wallpaper-url-input">
        <button id="add-custom-wallpaper" class="btn-primary">+ Add Custom</button>
      </div>
      <div id="custom-wallpapers-section"></div>
      <div class="wallpaper-section">
        <h4>Built-in Gallery</h4>
        <div class="wallpaper-grid" id="builtin-wallpapers-grid"></div>
      </div>
    </div>`;
  document.body.appendChild(modal);

  // Build custom wallpapers section safely with DOM API
  if (settings.customWallpapers && settings.customWallpapers.length > 0) {
    const customSection = document.getElementById('custom-wallpapers-section');
    const section = document.createElement('div');
    section.className = 'wallpaper-section';
    const heading = document.createElement('h4');
    heading.textContent = 'My Wallpapers';
    section.appendChild(heading);
    const grid = document.createElement('div');
    grid.className = 'wallpaper-grid';
    grid.id = 'custom-wallpapers-grid';
    settings.customWallpapers.forEach((wallpaper, index) => {
      const item = document.createElement('div');
      item.className = 'wallpaper-item custom';
      item.dataset.customIndex = index;
      const img = document.createElement('img');
      img.src = wallpaper.url;
      img.alt = wallpaper.name || 'Custom';
      img.loading = 'lazy';
      const nameDiv = document.createElement('div');
      nameDiv.className = 'wallpaper-name';
      nameDiv.textContent = wallpaper.name || 'Custom ' + (index + 1);
      const delBtn = document.createElement('button');
      delBtn.className = 'wallpaper-delete';
      delBtn.dataset.customIndex = index;
      delBtn.textContent = '×';
      item.appendChild(img);
      item.appendChild(nameDiv);
      item.appendChild(delBtn);
      grid.appendChild(item);
    });
    section.appendChild(grid);
    customSection.appendChild(section);
  }

  // Build built-in wallpapers with DOM API (hardcoded data, but consistent approach)
  const builtinGrid = document.getElementById('builtin-wallpapers-grid');
  WALLPAPER_GALLERY.forEach((wallpaper, index) => {
    const item = document.createElement('div');
    item.className = 'wallpaper-item';
    item.dataset.index = index;
    const img = document.createElement('img');
    img.src = wallpaper.thumbnail;
    img.alt = wallpaper.name;
    img.loading = 'lazy';
    const nameDiv = document.createElement('div');
    nameDiv.className = 'wallpaper-name';
    nameDiv.textContent = wallpaper.name;
    item.appendChild(img);
    item.appendChild(nameDiv);
    builtinGrid.appendChild(item);
  });
  
  document.getElementById('close-gallery').addEventListener('click', () => {
    modal.remove();
  });
  
  // Add custom wallpaper
  const customUrlInput = document.getElementById('custom-wallpaper-url');
  const addCustomBtn = document.getElementById('add-custom-wallpaper');
  
  addCustomBtn.addEventListener('click', () => {
    const url = customUrlInput.value.trim();
    if (!url) {
      alert('Please enter an image URL');
      return;
    }
    
    // Validate URL
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      alert('Please enter a valid URL starting with http:// or https://');
      return;
    }
    
    // Test if image loads
    const testImg = new Image();
    testImg.onload = () => {
      const name = prompt('Name this wallpaper (optional):') || `Custom ${(settings.customWallpapers?.length || 0) + 1}`;
      
      if (!settings.customWallpapers) settings.customWallpapers = [];
      settings.customWallpapers.push({
        name,
        url,
        thumbnail: url
      });
      
      settings.backgroundUrl = url;
      settings.backgroundType = 'cover';
      saveSettings();
      applyBackground();
      
      const bgUrlInput = document.getElementById('bg-url-input');
      if (bgUrlInput) bgUrlInput.value = url;
      
      modal.remove();
    };
    
    testImg.onerror = () => {
      alert('Failed to load image. Please check the URL.');
    };
    
    testImg.src = url;
  });
  
  // Handle Enter key
  customUrlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addCustomBtn.click();
  });
  
  // Delete custom wallpaper
  document.querySelectorAll('.wallpaper-delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const index = parseInt(btn.dataset.customIndex);
      if (confirm('Delete this wallpaper?')) {
        settings.customWallpapers.splice(index, 1);
        saveSettings();
        modal.remove();
        showWallpaperGallery(); // Refresh gallery
      }
    });
  });
  
  // Select custom wallpaper
  document.querySelectorAll('.wallpaper-item.custom').forEach(item => {
    item.addEventListener('click', () => {
      const index = parseInt(item.dataset.customIndex);
      const wallpaper = settings.customWallpapers[index];
      settings.backgroundUrl = wallpaper.url;
      settings.backgroundType = 'cover';
      saveSettings();
      applyBackground();
      
      const bgUrlInput = document.getElementById('bg-url-input');
      if (bgUrlInput) bgUrlInput.value = wallpaper.url;
      
      modal.remove();
    });
  });
  
  // Select built-in wallpaper
  document.querySelectorAll('.wallpaper-item:not(.custom)').forEach(item => {
    item.addEventListener('click', () => {
      const index = parseInt(item.dataset.index);
      const wallpaper = WALLPAPER_GALLERY[index];
      settings.backgroundUrl = wallpaper.url;
      settings.backgroundType = 'cover';
      saveSettings();
      applyBackground();
      
      const bgUrlInput = document.getElementById('bg-url-input');
      if (bgUrlInput) bgUrlInput.value = wallpaper.url;
      
      modal.remove();
    });
  });
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

//Apply background
function applyBackground() {
  const container = document.getElementById('background-container');
  
  if (settings.backgroundUrl) {
    const safeUrl = settings.backgroundUrl.replace(/[()'"\\]/g, '\\$&');
    container.style.backgroundImage = `url("${safeUrl}")`;
    
    switch (settings.backgroundType) {
      case 'cover':
        container.style.backgroundSize = 'cover';
        container.style.backgroundRepeat = 'no-repeat';
        break;
      case 'contain':
        container.style.backgroundSize = 'contain';
        container.style.backgroundRepeat = 'no-repeat';
        break;
      case 'tile':
        container.style.backgroundSize = 'auto';
        container.style.backgroundRepeat = 'repeat';
        break;
    }
  } else {
    container.style.backgroundImage = '';
  }
}

// Theme Management
function initTheme() {
  const theme = settings.theme || 'light';
  if (theme === 'dark') {
    document.body.classList.add('dark-theme');
  }
}

function toggleTheme() {
  settings.theme = settings.theme === 'light' ? 'dark' : 'light';
  saveSettings();
  if (settings.theme === 'dark') {
    document.body.classList.add('dark-theme');
  } else {
    document.body.classList.remove('dark-theme');
  }
}

function applyClockFont() {
  const font = settings.clockFont || 'segoe-ui';
  document.body.classList.remove('font-inter', 'font-ibm-plex-mono');
  
  if (font === 'inter') {
    document.body.classList.add('font-inter');
  } else if (font === 'ibm-plex-mono') {
    document.body.classList.add('font-ibm-plex-mono');
  }
}

// Search Bar
function initSearchBar() {
  const searchInput = document.getElementById('search-input');
  const searchEngineSelect = document.getElementById('search-engine-select');
  
  if (!searchInput || !searchEngineSelect) return;
  
  searchEngineSelect.value = settings.searchEngine || 'google';
  
  searchEngineSelect.addEventListener('change', () => {
    settings.searchEngine = searchEngineSelect.value;
    saveSettings();
  });
  
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const query = searchInput.value.trim();
      if (query) {
        performSearch(query);
      }
    }
  });
}

function performSearch(query) {
  const engine = settings.searchEngine || 'google';
  let searchUrl;
  const encodedQuery = encodeURIComponent(query);
  
  switch(engine) {
    case 'google':
      searchUrl = `https://www.google.com/search?q=${encodedQuery}`;
      break;
    case 'bing':
      searchUrl = `https://www.bing.com/search?q=${encodedQuery}`;
      break;
    case 'custom':
      if (settings.customSearchUrl) {
        searchUrl = settings.customSearchUrl + encodedQuery;
      } else {
        searchUrl = `https://www.google.com/search?q=${encodedQuery}`;
      }
      break;
    default:
      searchUrl = `https://www.google.com/search?q=${encodedQuery}`;
  }
  window.location.href = searchUrl;
}

// Drag & Drop Reordering
function enableDragAndDrop() {
  const container = document.getElementById('quick-links');
  let draggedElement = null;
  let draggedFromCategory = null;
  let draggedFromIndex = null;
  
  container.addEventListener('dragstart', (e) => {
    if (e.target.classList.contains('link-item')) {
      draggedElement = e.target;
      draggedFromCategory = parseInt(draggedElement.dataset.categoryIndex);
      draggedFromIndex = parseInt(draggedElement.dataset.linkIndex);
      e.target.style.opacity = '0.5';
      e.dataTransfer.effectAllowed = 'move';
    }
  });
  
  container.addEventListener('dragend', (e) => {
    if (draggedElement) {
      draggedElement.style.opacity = '1';
      draggedElement = null;
    }
  });
  
  container.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  });
  
  container.addEventListener('drop', (e) => {
    e.preventDefault();
    
    if (draggedElement && e.target.classList.contains('link-item')) {
      const targetCategory = parseInt(e.target.dataset.categoryIndex);
      const targetIndex = parseInt(e.target.dataset.linkIndex);
      
      if (draggedFromCategory === targetCategory) {
        const links = settings.quickLinks[draggedFromCategory].links;
        const [draggedLink] = links.splice(draggedFromIndex, 1);
        links.splice(targetIndex, 0, draggedLink);
      } else {
        const draggedLink = settings.quickLinks[draggedFromCategory].links.splice(draggedFromIndex, 1)[0];
        settings.quickLinks[targetCategory].links.splice(targetIndex, 0, draggedLink);
        
        if (settings.quickLinks[draggedFromCategory].links.length === 0) {
          settings.quickLinks.splice(draggedFromCategory, 1);
        }
      }
      
      saveSettings();
      initQuickLinks();
    }
  });
}
