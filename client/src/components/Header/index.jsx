import React from 'react';
import Button from '@mui/material/Button';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectIsAuth, logout } from '../../redux/slices/auth';

import styles from './Header.module.scss';
import Container from '@mui/material/Container';
import { Avatar } from '@mui/material';

export const Header = () => {
  const dispatch = useDispatch();
  const isAuth = useSelector(selectIsAuth);
  const userData = useSelector(state => state.auth.data);

  const onClickLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      dispatch(logout())
      window.localStorage.removeItem('token');
    }
  };

  return (
    <div className={styles.root}>
      <Container maxWidth="lg">
        <div className={styles.inner}>
          <div className={styles.logoSection}>
            <Link className={styles.logo} to="/">
              <div>MY BLOG</div>
            </Link>
            <Link to="/profile">

              <Avatar
                title={userData?.fullName || ''}
                classes={{ root: styles.avatar }}
                src={userData?.avatarUrl ? `http://localhost:4444${userData.avatarUrl}`
                  : undefined
                }
              />
            </Link>
            <div>{userData?.fullName}</div>
          </div>
          <div className={styles.buttons}>
            {isAuth ? (
              <>
                <Link to="/add-post">
                  <Button variant="contained">Write Article</Button>
                </Link>
                <Button onClick={onClickLogout} variant="contained" color="error">
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outlined">Sign In</Button>
                </Link>
                <Link to="/register">
                  <Button variant="contained">Create Account</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
};
