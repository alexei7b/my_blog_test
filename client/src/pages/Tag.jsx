import axios from '../axios';
import React, { useEffect, useState } from 'react';
import { Post } from "../components/Post";
import { useParams } from 'react-router-dom'

export const Tag = () => {
    const { name } = useParams();
    const [posts, setPosts] = useState([]);
    const [isLoading, setLoading] = useState(true);
    console.log(posts)

    useEffect(() => {
        axios.get(`/tags/${name}`)
            .then(({ data }) => {
                setPosts(data);
                setLoading(false)
            })
            .catch(err => {
                console.log(err)
                setLoading(false)
            })
    }, [name])

    console.log(name)
    return (
        <div>
            <h1>Articles with tags: {name}</h1>
            {
                isLoading ? (<p>Loading...</p>)
                    :
                    (
                        posts.map((obj) => (
                            <Post
                                id={obj._id}
                                title={obj.title}
                                imageUrl={obj.imageUrl}
                                user={obj.user}
                                createdAt={obj.createdAt}
                                viewsCount={obj.viewCount}
                                commentsCount={obj.commentsCount}
                                tags={obj.tags}
                                key={obj._id}
                            />
                        ))
                    )
            }
        </div>
    )
}

