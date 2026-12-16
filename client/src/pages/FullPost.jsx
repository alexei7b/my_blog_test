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
        // imageUrl="https://res.cloudinary.com/practicaldev/image/fetch/s--UnAfrEG8--/c_imagga_scale,f_auto,fl_progressive,h_420,q_auto,w_1000/https://dev-to-uploads.s3.amazonaws.com/uploads/articles/icohm5g0axh9wjmu4oc3.png"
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
      {/* <CommentsBlock
        items={[
          {
            user: {
              fullName: "Vasya Pupkin",
              avatarUrl: "https://mui.com/static/images/avatar/1.jpg",
            },
            text: "One test comment",
          },
          {
            user: {
              fullName: "Ivan Ivanov",
              avatarUrl: "https://mui.com/static/images/avatar/2.jpg",
            },
            text: "When displaying three lines or more, the avatar is not aligned at the top. You should set the prop to align the avatar at the top",
          },
        ]}
        isLoading={false}
      >
        <Index />
      </CommentsBlock> */}
    </>
  );
};
