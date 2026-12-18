import React from 'react';
import { useState, useEffect } from 'react';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import axios from '../../axios';
import { useNavigate } from 'react-router-dom';

import styles from './Login.module.scss';
import { useDispatch } from 'react-redux';
import { fetchRegister, fetchAuthMe } from '../../redux/slices/auth';
import { useForm } from 'react-hook-form';


export const Registration = () => {
  // const isAuth = useSelector(selectIsAuth);
  const [avatar, setAvatar] = useState(null);
  // const [avatarUrl, setAvatarUrl] = useState('');
  const [preview, setPreview] = useState('');

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { register, handleSubmit, formState: { errors, isValid } } = useForm({
    mode: 'onChange',
    defaultValues: {
      fullName: '',
      email: '',
      password: ''
    }
  })

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const onSubmit = async (values) => {

    try {
      const result = await dispatch(fetchRegister(values)).unwrap();

      if (!result.token) {
        throw new Error('Token not received');
      }
      window.localStorage.setItem('token', result.token);

      console.log('REGISTERED USER:', result);

      if (avatar) {

        console.log('AVATAR EXISTS:', avatar);
        await uploadAvatar();

        // actual user data
        await dispatch(fetchAuthMe()).unwrap();

      } else {
        console.log('AVATAR NOT SELECTED');
      }
      navigate('/')

    } catch (err) {
      console.log('REGISTRATION ERROR:', err);
      alert('REGISTRATION ERROR');
    }

  }

  const handleChangeFile = (event) => {
    const file = event.target.files[0];

    if (file) {
      setAvatar(file);
      setPreview(URL.createObjectURL(file));

      console.log('SELECTED FILE:', file);
      console.log('FILE NAME:', file.name);
      console.log('FILE TYPE:', file.type);

    }
  }

  const uploadAvatar = async () => {
    console.log('UPLOAD AVATAR START');

    const formData = new FormData();

    formData.append('image', avatar);

    console.log('SENDING REQUEST');


    const { data } = await axios.patch('/users/avatar', formData);

    console.log('SERVER RESPONSE:', data);
  };

  return (
    <Paper classes={{ root: styles.root }}>
      <Typography classes={{ root: styles.title }} variant="h5">
        Создание аккаунта
      </Typography>
      <div className={styles.avatar}>
        <Avatar
          src={preview}
          sx={{ width: 100, height: 100 }} />

        <input type="file"
          accept="image/*"
          onChange={handleChangeFile} />


      </div>
      <form onSubmit={handleSubmit(onSubmit)}>

        <TextField className={styles.field} label="Full Name"
          error={Boolean(errors.fullName?.message)}
          helperText={errors.fullName?.message}
          {...register('fullName', {
            required: 'Enter full name',
            minLength: {
              value: 2,
              message: 'Minimun 2 simbols'
            }
          })}
          fullWidth />
        <TextField className={styles.field} label="E-Mail"
          error={Boolean(errors.email?.message)}
          helperText={errors.email?.message}
          {...register('email', {
            required: 'Enter email',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Enter valid email address'
            }
          })}
          fullWidth />
        <TextField className={styles.field} label="Password"
          error={Boolean(errors.password?.message)}
          helperText={errors.password?.message}
          type='password'
          {...register('password', {
            required: 'Enter password',
            minLength: {
              value: 5,
              message: 'Minimun 5 simbols'
            }
          })}
          fullWidth />
        <Button
          disabled={!isValid}
          type="submit"
          size="large" variant="contained" fullWidth>
          Зарегистрироваться
        </Button>
      </form>
    </Paper>
  );
};
