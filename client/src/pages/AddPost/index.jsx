import React from 'react';
import TextField from '@mui/material/TextField';
import SimpleMDE from 'react-simplemde-editor';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import { selectIsAuth } from '../../redux/slices/auth';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';

import axios from '../../axios';
import { NavLink, Navigate, useNavigate, useParams } from 'react-router-dom';

import 'easymde/dist/easymde.min.css';
import styles from './AddPost.module.scss';
import { useState } from 'react';
import { useRef } from 'react';

export const AddPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setLoading] = useState(Boolean(id));
  const isAuth = useSelector(selectIsAuth);
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [tags, setTags] = useState('');
  const inputFileRef = useRef(null);
  const [imageUrl, setImageUrl] = useState('');
  const isEditing = Boolean(id);
  // const [value, setValue] = React.useState('');

  const handleChangeFile = async (event) => {
    console.log(event.target.files);
    try {
      const formData = new FormData();
      const file = event.target.files[0];
      formData.append('image', file);

      const { data } = await axios.post('/upload', formData);
      setImageUrl(data.url);
      console.log(data.url)

      console.log(data)
    } catch (err) {
      console.warn(err);
      console.log(err)
      alert('Error sending file')
    }
  };

  const onClickRemoveImage = () => {
    setImageUrl('');
  };

  const onChange = React.useCallback((text) => {
    setText(text);
  }, []);

  const onSubmit = async () => {
    try {
      setLoading(true);

      const fields = {
        title,
        imageUrl,
        tags: tags.split(' ').filter(Boolean),
        text
      }
      const { data } = isEditing
        ? await axios.patch(`/posts/${id}`, fields)
        : await axios.post('/posts', fields);
      const postId = isEditing ? id : data._id;
      navigate(`/posts/${postId}`);
    } catch (err) {
      console.log(err)
    }
  }

  useEffect(() => {
    if (id) {
      axios.get(`/posts/${id}`)
        .then(({ data }) => {
          setTitle(data.title);
          setText(data.text);
          setImageUrl(data.imageUrl);
          setTags(data.tags?.join(' ') || '');
        }).catch(err => {
          console.log(err);
          alert('Error to get the article')
        })
    }
  }, [id])

  // console.log({ title, text, tags })


  const options = React.useMemo(
    () => ({
      spellChecker: false,
      maxHeight: '400px',
      autofocus: true,
      placeholder: 'Enter text...',
      status: false,
      autosave: {
        enabled: true,
        delay: 1000,
      },
    }),
    [],
  );


  if (!isAuth) {
    return <Navigate to="/" replace />
  }

  return (
    <Paper style={{ padding: 30 }}>
      <Button
        onClick={() => inputFileRef.current.click()}
        variant="outlined" size="large">
        Load preview
      </Button>
      <input ref={inputFileRef} type="file" onChange={handleChangeFile} hidden />
      {imageUrl && (
        <>
          <Button variant="contained" color="error" onClick={onClickRemoveImage}>
            Remove
          </Button>
          <img className={styles.image}
            src={imageUrl.startsWith('http')
              ? imageUrl
              : `${process.env.REACT_APP_API_URL || 'http://locolhost:4444'}${imageUrl}`}
            alt="Uploaded" />
        </>
      )}

      <br />
      <br />
      <TextField
        classes={{ root: styles.title }}
        variant="standard"
        placeholder="Article title..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        fullWidth
      />
      <TextField classes={{ root: styles.tags }} variant="standard" placeholder="Tags" fullWidth
        value={tags}
        onChange={(e) => setTags(e.target.value)}
      />
      <SimpleMDE className={styles.editor} value={text} onChange={onChange} options={options} />
      <div className={styles.buttons}>
        <Button onClick={onSubmit} size="large" variant="contained">
          {isEditing ? 'Save' : 'Create'}
        </Button>

        <Button component={NavLink} to="/" size="large">Cancel</Button>

      </div>
    </Paper>
  );
};
