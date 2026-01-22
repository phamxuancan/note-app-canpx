import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, Edit2, Save, X, ArrowLeft } from 'lucide-react';
import './App.css';

function App() {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState('all');
  const [editForm, setEditForm] = useState({ title: '', content: '', tag: 'personal' });
  const [currentScreen, setCurrentScreen] = useState('list');

  // Load notes from localStorage on mount
  useEffect(() => {
    const savedNotes = localStorage.getItem('notes-data');
    if (savedNotes) {
      try {
        setNotes(JSON.parse(savedNotes));
      } catch (error) {
        console.error('Error loading notes:', error);
      }
    }
  }, []);

  const saveNotes = (updatedNotes) => {
    try {
      localStorage.setItem('notes-data', JSON.stringify(updatedNotes));
      setNotes(updatedNotes);
    } catch (error) {
      console.error('Error saving notes:', error);
      alert('Không thể lưu ghi chú. Vui lòng thử lại.');
    }
  };

  const createNewNote = () => {
    setEditForm({ title: '', content: '', tag: 'personal' });
    setIsEditing(true);
    setSelectedNote(null);
    setCurrentScreen('edit');
  };

  const saveNote = () => {
    if (!editForm.title.trim()) {
      alert('Vui lòng nhập tiêu đề!');
      return;
    }

    const newNote = {
      id: selectedNote?.id || Date.now(),
      title: editForm.title,
      content: editForm.content,
      tag: editForm.tag,
      createdAt: selectedNote?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    let updatedNotes;
    if (selectedNote) {
      updatedNotes = notes.map(note => note.id === selectedNote.id ? newNote : note);
    } else {
      updatedNotes = [newNote, ...notes];
    }

    saveNotes(updatedNotes);
    setSelectedNote(newNote);
    setIsEditing(false);
    setCurrentScreen('view');
  };

  const deleteNote = (noteId) => {
    if (window.confirm('Bạn có chắc muốn xóa ghi chú này?')) {
      const updatedNotes = notes.filter(note => note.id !== noteId);
      saveNotes(updatedNotes);
      setSelectedNote(null);
      setCurrentScreen('list');
    }
  };

  const editNote = (note) => {
    setEditForm({ title: note.title, content: note.content, tag: note.tag });
    setSelectedNote(note);
    setIsEditing(true);
    setCurrentScreen('edit');
  };

  const viewNote = (note) => {
    setSelectedNote(note);
    setIsEditing(false);
    setCurrentScreen('view');
  };

  const backToList = () => {
    setCurrentScreen('list');
    setSelectedNote(null);
    setIsEditing(false);
  };

  const cancelEdit = () => {
    if (selectedNote) {
      setCurrentScreen('view');
      setEditForm({ title: selectedNote.title, content: selectedNote.content, tag: selectedNote.tag });
    } else {
      setCurrentScreen('list');
    }
    setIsEditing(false);
  };

  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         note.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTag = filterTag === 'all' || note.tag === filterTag;
    return matchesSearch && matchesTag;
  });

  const tags = ['all', ...new Set(notes.map(note => note.tag))];

  const tagColors = {
    personal: 'tag-personal',
    work: 'tag-work',
    ideas: 'tag-ideas',
    todo: 'tag-todo'
  };

  // List Screen
  if (currentScreen === 'list') {
    return (
      <div className="app-container">
        <div className="header">
          <h1 className="app-title">📝 Ghi Chú</h1>
          
          <button onClick={createNewNote} className="btn btn-primary btn-new">
            <Plus size={20} />
            Tạo Ghi Chú Mới
          </button>

          <div className="search-box">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              placeholder="Tìm kiếm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="tag-filter">
            {tags.map(tag => (
              <button
                key={tag}
                onClick={() => setFilterTag(tag)}
                className={`tag-btn ${filterTag === tag ? 'tag-btn-active' : ''}`}
              >
                {tag === 'all' ? 'Tất cả' : tag}
              </button>
            ))}
          </div>
        </div>

        <div className="notes-list">
          {filteredNotes.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">{searchTerm ? 'Không tìm thấy ghi chú' : 'Chưa có ghi chú nào'}</p>
              <p className="empty-subtitle">Nhấn "Tạo Ghi Chú Mới" để bắt đầu</p>
            </div>
          ) : (
            filteredNotes.map(note => (
              <div key={note.id} onClick={() => viewNote(note)} className="note-item">
                <div className="note-item-header">
                  <h3 className="note-item-title">{note.title}</h3>
                  <span className={`tag ${tagColors[note.tag] || 'tag-default'}`}>
                    {note.tag}
                  </span>
                </div>
                <p className="note-item-content">{note.content}</p>
                <p className="note-item-date">
                  {new Date(note.updatedAt).toLocaleDateString('vi-VN', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // View Screen
  if (currentScreen === 'view' && selectedNote) {
    return (
      <div className="app-container">
        <div className="header-bar">
          <button onClick={backToList} className="btn-icon">
            <ArrowLeft size={24} />
          </button>
          
          <div className="header-actions">
            <button onClick={() => editNote(selectedNote)} className="btn btn-primary" title="Chỉnh sửa">
              <Edit2 size={20} />
            </button>
            <button onClick={() => deleteNote(selectedNote.id)} className="btn btn-danger" title="Xóa">
              <Trash2 size={20} />
            </button>
          </div>
        </div>

        <div className="note-view">
          <div className="note-tag-container">
            <span className={`tag ${tagColors[selectedNote.tag] || 'tag-default'}`}>
              {selectedNote.tag}
            </span>
          </div>
          <h2 className="note-view-title">{selectedNote.title}</h2>
          <p className="note-view-date">
            Cập nhật: {new Date(selectedNote.updatedAt).toLocaleDateString('vi-VN', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
          <div className="note-view-content">
            <p>{selectedNote.content}</p>
          </div>
        </div>
      </div>
    );
  }

  // Edit Screen
  if (currentScreen === 'edit') {
    return (
      <div className="app-container">
        <div className="header-bar">
          <button onClick={cancelEdit} className="btn-icon">
            <X size={24} />
          </button>
          
          <button onClick={saveNote} className="btn btn-success">
            <Save size={20} />
            Lưu
          </button>
        </div>

        <div className="edit-form">
          <div className="form-group">
            <label className="form-label">Phân loại</label>
            <select
              value={editForm.tag}
              onChange={(e) => setEditForm({...editForm, tag: e.target.value})}
              className="form-select"
            >
              <option value="personal">Personal</option>
              <option value="work">Work</option>
              <option value="ideas">Ideas</option>
              <option value="todo">Todo</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Tiêu đề</label>
            <input
              type="text"
              placeholder="Nhập tiêu đề ghi chú..."
              value={editForm.title}
              onChange={(e) => setEditForm({...editForm, title: e.target.value})}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Nội dung</label>
            <textarea
              placeholder="Nhập nội dung ghi chú..."
              value={editForm.content}
              onChange={(e) => setEditForm({...editForm, content: e.target.value})}
              className="form-textarea"
            />
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default App;