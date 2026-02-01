/*
 * Nikipedia client script
 *
 * This script drives the intro animation, rain effect generation,
 * login authentication, post creation and rendering. To keep things
 * simple and self‑contained, posts are stored in the browser's
 * localStorage under the 'nikipedia-posts' key. A dummy username
 * and password are defined for demonstration purposes. For real
 * applications, replace with server‑side authentication.
 */

document.addEventListener('DOMContentLoaded', () => {
  const intro = document.getElementById('intro');
  const main = document.getElementById('main');
  const startButton = document.getElementById('start-button');
  const rainLayer = document.getElementById('rain-layer');

  const loginSection = document.getElementById('login-section');
  const editorSection = document.getElementById('editor-section');
  const loginButton = document.getElementById('login-button');
  const logoutButton = document.getElementById('logout-button');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const postsContainer = document.getElementById('posts-container');

  const postTitleInput = document.getElementById('post-title');
  const postContentInput = document.getElementById('post-content');
  const postFileInput = document.getElementById('post-file');
  const addPostButton = document.getElementById('add-post-button');

  const validCredentials = {
    username: 'admin',
    password: 'nikipedia'
  };

  // Handler to start site (hide intro, show main, spawn rain)
  startButton.addEventListener('click', () => {
    // Fade out intro and then remove from DOM
    intro.style.transition = 'opacity 1s ease';
    intro.style.opacity = '0';
    setTimeout(() => {
      intro.style.display = 'none';
    }, 1000);
    main.classList.remove('main-hidden');
    spawnRain(100);
    // Load any saved posts
    loadPosts();
  });

  // Generate raindrop elements
  function spawnRain(count) {
    for (let i = 0; i < count; i++) {
      const drop = document.createElement('div');
      drop.classList.add('raindrop');
      // Random horizontal position
      drop.style.left = Math.random() * 100 + 'vw';
      // Random animation duration (speed)
      const duration = 2 + Math.random() * 3;
      drop.style.animationDuration = duration + 's';
      // Random delay to avoid sync
      const delay = Math.random() * -duration;
      drop.style.animationDelay = delay + 's';
      rainLayer.appendChild(drop);
    }
  }

  // Simple login handler
  loginButton.addEventListener('click', () => {
    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    if (username === validCredentials.username && password === validCredentials.password) {
      loginSection.classList.add('hidden');
      editorSection.classList.remove('hidden');
    } else {
      alert('Notoʼgʼri foydalanuvchi nomi yoki parol');
    }
  });

  // Logout resets to login view
  logoutButton.addEventListener('click', () => {
    editorSection.classList.add('hidden');
    loginSection.classList.remove('hidden');
  });

  // Add post event
  addPostButton.addEventListener('click', async () => {
    const title = postTitleInput.value.trim();
    const text = postContentInput.value.trim();
    const file = postFileInput.files[0];
    if (!title && !text && !file) {
      alert('Iltimos, sarlavha, matn yoki fayl kiriting');
      return;
    }
    let fileData = null;
    if (file) {
      fileData = await fileToDataURL(file);
    }
    const post = {
      id: Date.now(),
      title,
      text,
      fileData,
      mimeType: file ? file.type : null
    };
    // Save to storage
    const existing = getSavedPosts();
    existing.push(post);
    localStorage.setItem('nikipedia-posts', JSON.stringify(existing));
    // Render immediately
    renderPost(post);
    // Reset inputs
    postTitleInput.value = '';
    postContentInput.value = '';
    postFileInput.value = '';
  });

  // Convert file to base64 DataURL
  function fileToDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // Retrieve posts from localStorage
  function getSavedPosts() {
    try {
      const data = localStorage.getItem('nikipedia-posts');
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  // Load and render saved posts on start
  function loadPosts() {
    const posts = getSavedPosts();
    posts.forEach(p => renderPost(p));
  }

  // Render a single post into DOM
  function renderPost(post) {
    const wrapper = document.createElement('div');
    wrapper.classList.add('post');
    if (post.title) {
      const h3 = document.createElement('h3');
      h3.textContent = post.title;
      wrapper.appendChild(h3);
    }
    if (post.text) {
      const p = document.createElement('p');
      p.textContent = post.text;
      wrapper.appendChild(p);
    }
    if (post.fileData && post.mimeType) {
      if (post.mimeType.startsWith('image')) {
        const img = document.createElement('img');
        img.src = post.fileData;
        img.alt = post.title || 'Image';
        wrapper.appendChild(img);
      } else if (post.mimeType.startsWith('video')) {
        const video = document.createElement('video');
        video.src = post.fileData;
        video.controls = true;
        video.preload = 'metadata';
        wrapper.appendChild(video);
      } else if (post.mimeType.startsWith('audio')) {
        const audio = document.createElement('audio');
        audio.src = post.fileData;
        audio.controls = true;
        audio.preload = 'metadata';
        wrapper.appendChild(audio);
      } else {
        // Provide a download link for other file types
        const link = document.createElement('a');
        link.href = post.fileData;
        link.download = fileNameFromDataURL(post.fileData);
        link.textContent = 'Faylni yuklab olish';
        wrapper.appendChild(link);
      }
    }
    postsContainer.prepend(wrapper);
  }

  // Helper to extract file name from DataURL if available
  function fileNameFromDataURL(dataURL) {
    const parts = dataURL.split(';');
    const mimePart = parts[0];
    const ext = mimePart.split('/')[1];
    return `file.${ext}`;
  }
});