import React from "react";


import { useSelector } from "react-redux";
import { useState } from "react";
import { useParams } from "react-router-dom";
import axios from '../../axios';

import styles from "./AddComment.module.scss";

import TextField from "@mui/material/TextField";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";

export const Index = ({ onCommentAdded }) => {
  const userData = useSelector(state => state.auth.data);
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { id } = useParams();

  const onSubmit = async () => {
    if (!text.trim()) {
      return
    }
    try {
      setIsSubmitting(true);
      const { data } = await axios.post(`/posts/${id}/comments`, {
        text: text
      })
      console.log('Comment successfully created:', data)
      onCommentAdded(data);
      setText('')

    } catch (err) {
      console.log('Comment error: ', err)
    } finally {
      setIsSubmitting(false);
    }

  }

  // console.log('id:', id);
  // console.log('Comment text:', text);
  return (
    <>
      <div className={styles.root}>
        <Avatar
          classes={{ root: styles.avatar }}
          src={userData?.avatarUrl ? `http://localhost:4444${userData.avatarUrl}`
            : undefined
          }
        />
        <div className={styles.form}>
          <TextField
            label="Write on article"
            variant="outlined"
            maxRows={10}
            multiline
            fullWidth
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button
            variant="contained"
            onClick={onSubmit}
            disabled={isSubmitting || !text.trim()}
          >
            {isSubmitting ? 'Sending...' : 'Publish Article'}
          </Button>
        </div>
      </div>
    </>
  );
};
