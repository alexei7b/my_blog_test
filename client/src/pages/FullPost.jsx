import React from "react";
import { useState, useEffect } from 'react';
import { useParams } from "react-router-dom";
import { Post } from "../components/Post";
import { Index } from "../components/AddComment";
// import { CommentsBlock } from "../components/CommentsBlock";
import { CommentsBlock } from "../components/";
import ReactMarkdown from 'react-markdown';
import axios from "../axios";

export const FullPost = () => {

  const [data, setData] = useState();
  const [isLoading, setLoading] = useState(true);
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const { id } = useParams();



  useEffect(() => {
    axios.get(`/posts/${id}`).then(res => {

      setData(res.data)
      setLoading(false)
    }).catch((err) => {
      console.warn(err);
      alert('Error to get the article')

      setLoading(false);
    })
  }, [id])

  useEffect(() => {
    // console.log('Loading comments for post ', id);

    setCommentsLoading(true);
    axios.get(`/posts/${id}/comments`)
      .then((res) => {
        // console.log('Comments from server: ', res.data);

        setComments(res.data);
      })
      .catch((err) => {
        console.error('Error loading comments:', err)
      })
      .finally(() => {
        setCommentsLoading(false)
      })

  }, [id])

  if (isLoading) {
    return <Post isLoading={isLoading} isFullPost />
  }

  return (
    <>
      <Post
        id={data._id}
        title={data.title}
        user={data.user}
        imageUrl={data.imageUrl}
        createdAt={data.createdAt}
        viewsCount={data.viewsCount}
        commentsCount={data.commentsCount}
        tags={data.tags}
        isFullPost
      >
        {/* <p>
          {data.text}
        </p> */}
        <ReactMarkdown>{data.text}</ReactMarkdown>
      </Post>
      <CommentsBlock
        items={comments}
        isLoading={commentsLoading}
      >
        <Index
          onCommentAdded={(newComment) => {
            setComments((prevComments) => [...prevComments, newComment])
          }}
        />
      </CommentsBlock>

    </>
  );
};
