<?php include 'header.php'; ?>
<?php include 'sidebar.php'; ?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Blog Management</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="main-content">
    <div class="page-header">
      <h1>Blog Management</h1>
      <button id="openAddModal" class="btn btn-primary">Add New Blog</button>
    </div>
    <div id="loading" class="loading-spinner" style="display:none;">Loading...</div>
    <div id="emptyState" class="empty-state" style="display:none;">
      <div class="icon-placeholder">&#128196;</div>
      <h3>No blogs yet</h3>
      <p>Create your first blog post to get started!</p>
    </div>
    <div id="blogGrid" class="blog-grid"></div>
  </div>
  <!-- Modals -->
  <div id="addModal" class="modal">
    <div class="modal-content">
      <span class="close" id="closeAddModal">&times;</span>
      <h2>Create New Blog Post</h2>
      <form id="addBlogForm" enctype="multipart/form-data">
        <input type="text" name="title" placeholder="Title *" required>
        <input type="text" name="author" placeholder="Author *" required>
        <textarea name="excerpt" placeholder="Excerpt"></textarea>
        <input type="text" name="tags" placeholder="Tags (comma separated)">
        <input type="file" name="featuredImage" accept="image/*">
        <textarea name="content" placeholder="Content *" required></textarea>
        <button type="submit">Create Blog</button>
      </form>
    </div>
  </div>
  <div id="editModal" class="modal">
    <div class="modal-content">
      <span class="close" id="closeEditModal">&times;</span>
      <h2>Edit Blog Post</h2>
      <form id="editBlogForm" enctype="multipart/form-data">
        <input type="hidden" name="id">
        <input type="text" name="title" placeholder="Title *" required>
        <input type="text" name="author" placeholder="Author *" required>
        <textarea name="excerpt" placeholder="Excerpt"></textarea>
        <input type="text" name="tags" placeholder="Tags (comma separated)">
        <input type="file" name="featuredImage" accept="image/*">
        <textarea name="content" placeholder="Content *" required></textarea>
        <button type="submit">Update Blog</button>
      </form>
    </div>
  </div>
  <div id="deleteModal" class="modal">
    <div class="modal-content">
      <h2>Delete Blog</h2>
      <p>Are you sure you want to delete this blog post? This action cannot be undone.</p>
      <button id="confirmDelete" class="btn btn-error">Delete</button>
      <button id="cancelDelete" class="btn">Cancel</button>
    </div>
  </div>
  <script src="script.js"></script>
</body>
</html> 