document.addEventListener('DOMContentLoaded', function() {
  // Modal elements
  const addModal = document.getElementById('addModal');
  const editModal = document.getElementById('editModal');
  const deleteModal = document.getElementById('deleteModal');
  const openAddModalBtn = document.getElementById('openAddModal');
  const closeAddModalBtn = document.getElementById('closeAddModal');
  const closeEditModalBtn = document.getElementById('closeEditModal');
  const confirmDeleteBtn = document.getElementById('confirmDelete');
  const cancelDeleteBtn = document.getElementById('cancelDelete');

  let blogs = [];
  let blogToEdit = null;
  let blogToDelete = null;

  // Show/hide modals
  function showModal(modal) { modal.classList.add('show'); }
  function hideModal(modal) { modal.classList.remove('show'); }

  openAddModalBtn.onclick = () => showModal(addModal);
  closeAddModalBtn.onclick = () => hideModal(addModal);
  closeEditModalBtn.onclick = () => hideModal(editModal);
  cancelDeleteBtn.onclick = () => hideModal(deleteModal);

  // Fetch and display blogs
  function fetchBlogs() {
    document.getElementById('loading').style.display = 'flex';
    document.getElementById('emptyState').style.display = 'none';
    document.getElementById('blogGrid').innerHTML = '';
    fetch('get_posts.php')
      .then(res => res.json())
      .then(data => {
        blogs = data;
        renderBlogs();
      })
      .catch(() => {
        blogs = [];
        renderBlogs();
      })
      .finally(() => {
        document.getElementById('loading').style.display = 'none';
      });
  }

  function renderBlogs() {
    const grid = document.getElementById('blogGrid');
    grid.innerHTML = '';
    if (!blogs || blogs.length === 0) {
      document.getElementById('emptyState').style.display = 'block';
      return;
    }
    document.getElementById('emptyState').style.display = 'none';
    blogs.forEach(blog => {
      const card = document.createElement('div');
      card.className = 'blog-card';
      card.innerHTML = `
        ${blog.featuredImage ? `<img src="${blog.featuredImage}" class="blog-img" alt="${blog.title}">` : ''}
        <div class="blog-content">
          <h2>${blog.title}</h2>
          <p class="excerpt">${blog.excerpt ? blog.excerpt : (blog.content ? blog.content.substring(0, 120) + '...' : '')}</p>
          <div class="tags">
            ${(blog.tags || []).slice(0,3).map(tag => `<span class="tag">${tag}</span>`).join('')}
            ${(blog.tags && blog.tags.length > 3) ? `<span class="tag">+${blog.tags.length-3} more</span>` : ''}
          </div>
          <div class="meta">
            <span>By ${blog.author}</span>
            <span>${formatDate(blog.createdAt)}</span>
          </div>
          <div class="actions">
            <button class="edit" data-id="${blog.id}">Edit</button>
            <button class="delete" data-id="${blog.id}">Delete</button>
          </div>
        </div>
      `;
      // Edit
      card.querySelector('.edit').onclick = () => openEditModal(blog);
      // Delete
      card.querySelector('.delete').onclick = () => openDeleteModal(blog);
      grid.appendChild(card);
    });
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  // Add Blog
  document.getElementById('addBlogForm').onsubmit = function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    fetch('add_post.php', {
      method: 'POST',
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          hideModal(addModal);
          fetchBlogs();
          this.reset();
          alert('Blog created successfully!');
        } else {
          alert(data.message || 'Failed to create blog.');
        }
      })
      .catch(() => alert('Failed to create blog.'));
  };

  // Edit Blog
  function openEditModal(blog) {
    blogToEdit = blog;
    const form = document.getElementById('editBlogForm');
    form.id.value = blog.id;
    form.title.value = blog.title;
    form.author.value = blog.author;
    form.excerpt.value = blog.excerpt || '';
    form.tags.value = (blog.tags || []).join(', ');
    form.content.value = blog.content;
    // featuredImage left blank for new upload
    showModal(editModal);
  }
  document.getElementById('editBlogForm').onsubmit = function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    fetch('update_post.php', {
      method: 'POST',
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          hideModal(editModal);
          fetchBlogs();
          alert('Blog updated successfully!');
        } else {
          alert(data.message || 'Failed to update blog.');
        }
      })
      .catch(() => alert('Failed to update blog.'));
  };

  // Delete Blog
  function openDeleteModal(blog) {
    blogToDelete = blog;
    showModal(deleteModal);
  }
  confirmDeleteBtn.onclick = function() {
    if (!blogToDelete) return;
    fetch('delete_post.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: blogToDelete.id })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          hideModal(deleteModal);
          fetchBlogs();
          alert('Blog deleted successfully!');
        } else {
          alert(data.message || 'Failed to delete blog.');
        }
      })
      .catch(() => alert('Failed to delete blog.'));
  };

  // Initial fetch
  fetchBlogs();
}); 