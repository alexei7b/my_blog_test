import React, { useMemo, useState } from 'react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Grid from '@mui/material/Grid';

import { Post } from '../components/Post';
import { TagsBlock } from '../components/TagsBlock';
import { CommentsBlock } from '../components/CommentsBlock';
import { fetchPosts, fetchTags } from '../redux/slices/posts';
import { fetchComments } from '../redux/slices/comments';


export const Home = () => {
  const dispatch = useDispatch();
  const [sortBy, setSortBy] = useState('new');
  const { posts, tags } = useSelector(state => state.posts);
  const userData = useSelector(state => state.auth.data);

  const { items: comments, status: commentsStatus } =
    useSelector(state => state.comments);

  // console.log(userData?._id);
  const isPostsLoading = posts.status === 'loading';
  const isTagsLoading = tags.status === 'loading';
  const sortedPosts = useMemo(() => {
    if (sortBy === 'new') {
      return [...posts.items].sort((a, b) => {
        return new Date(b.createdAt) - new Date(a.createdAt)
      });
    }
    if (sortBy === 'popular') {
      return [...posts.items].sort((a, b) => {
        return b.viewsCount - a.viewsCount
      })
    }
    return posts.items;
  }, [posts.items, sortBy])

  useEffect(() => {
    dispatch(fetchPosts())
    dispatch(fetchTags())
    dispatch(fetchComments())
  }, [dispatch])

  // console.log(posts.items);


  return (
    <>
      <Tabs style={{ marginBottom: 15 }} value={sortBy}
        onChange={(_, newValue) => setSortBy(newValue)}
        aria-label="basic tabs example">
        <Tab label="New Posts" value="new" />
        <Tab label="Popular" value="popular" />
      </Tabs>
      <Grid container spacing={4}>
        <Grid xs={8} item>
          {(isPostsLoading ? [...Array(5)] : sortedPosts).map((obj, index) =>
            isPostsLoading ?
              (<Post key={index} isLoading={true} />)
              :
              (
                <Post
                  id={obj._id}
                  title={obj.title}
                  imageUrl={obj.imageUrl}
                  user={obj.user}
                  createdAt={obj.createdAt}
                  viewsCount={obj.viewsCount}
                  commentsCount={obj.commentsCount}
                  tags={obj.tags}
                  isEditable={userData?._id === obj.user._id}
                  key={obj._id}
                />
              ))}
        </Grid>
        <Grid xs={4} item>
          <TagsBlock items={tags.items} isLoading={isTagsLoading} />

          <CommentsBlock
            items={comments}
            isLoading={commentsStatus === 'loading'}
          />
        </Grid>
      </Grid>
    </>
  );
};
