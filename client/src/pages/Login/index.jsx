import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAuth, selectIsAuth } from "../../redux/slices/auth";
import { Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";

import styles from "./Login.module.scss";

export const Login = () => {
  const isAuth = useSelector(selectIsAuth);
  const dispatch = useDispatch();
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      email: '',
      password: ''
    }
  })

  const onSubmit = async (values) => {
    const data = await dispatch(fetchAuth(values));

    if (!data.payload) {
      return alert("can't enter")
    }
    if ('token' in data.payload) {
      window.localStorage.setItem('token', data.payload.token)
    }

  }


  if (isAuth) {
    return <Navigate to="/" />
  }
  return (
    <Paper classes={{ root: styles.root }}>
      <Typography classes={{ root: styles.title }} variant="h5">
        Welcome Back
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)}>

        <TextField
          className={styles.field}
          label="E-Mail"
          error={!!errors.email}
          helperText={errors.email?.message}
          {...register('email', {
            required: 'Enter email',
            pattern: {
              value: /^\S+@\S+\.\S+$/,
              message: 'Invalid email address'
            }
          })}
          fullWidth
        />
        <TextField
          className={styles.field}
          label="Password"
          type="password"
          error={!!errors.password}
          helperText={errors.password?.message}
          {...register('password', {
            required: 'Enter password'
          })}
          fullWidth
        />
        <Button type="submit" size="large" variant="contained" fullWidth>
          Sign In
        </Button>
      </form>
    </Paper>
  );
};
