
import React, { useState } from 'react';

import { useSelector, useDispatch } from 'react-redux';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import axios from '../../axios';
import { fetchUpdateAvatar } from '../../redux/slices/auth';

export const Profile = () => {
    const userData = useSelector(state => state.auth.data);
    const [avatar, setAvatar] = useState(null);
    const [preview, setPreview] = useState('');

    const dispatch = useDispatch();

    const handleChangeFile = (event) => {
        const file = event.target.files[0];

        if (file) {
            setAvatar(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const uploadAvatar = async () => {
        try {
            const formData = new FormData();

            formData.append('image', avatar);

            await dispatch(fetchUpdateAvatar(formData)).unwrap();

            console.log('AVATAR UPDATED SUCCESSFULLY');

        } catch (err) {
            console.log('UPLOAD ERROR:', err);
        }
    }

    return (
        <Paper sx={{ padding: 3, marginTop: 3 }}>
            <Typography variant="h4" gutterBottom>
                Личный кабинет
            </Typography>

            <Avatar
                src={
                    preview ||
                    (userData?.avatarUrl
                        ? `http://localhost:4444${userData.avatarUrl}`
                        : undefined)
                }
                sx={{ width: 100, height: 100, marginBottom: 2 }}
            />
            <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleChangeFile}
            />
            <button
                onClick={uploadAvatar}
                disabled={!avatar}
            >
                Загрузить аватар
            </button>

            <Typography variant="h6">
                {userData?.fullName}
            </Typography>

            <Typography color="text.secondary">
                {userData?.email}
            </Typography>
        </Paper>
    );
};
