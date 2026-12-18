import PostModel from '../models/Post.js';
import CommentModel from '../models/Comment.js'

export const create = async (req, res) => {
    try {
        console.log('POST request received!');

        const doc = new PostModel({
            title: req.body.title,
            text: req.body.text,
            tags: req.body.tags,
            imageUrl: req.body.imageUrl,
            user: req.userId
        })

        const post = await doc.save();

        res.json(post)
    } catch (err) {
        console.log(err);
        if (err.code === 11000) {
            return res.status(400).json({
                message: 'Article with this title or text already exists'
            });
        }
        res.status(500).json({
            message: 'Failed to create the article'
        })
    }
}

export const getAll = async (req, res) => {
    try {
        const posts = await PostModel.find().populate('user', 'fullName avatarUrl').exec();

        const commentCounts = await CommentModel.aggregate([
            {
                $group: {
                    _id: '$post',
                    count: { $sum: 1 }
                }
            }
        ]);

        const countsMap = new Map(
            commentCounts.map(item => [
                item._id.toString(),
                item.count
            ])
        )

        const postsWithComments = posts.map(post => ({
            ...post.toObject(),
            commentsCount: countsMap.get(post._id.toString()) || 0
        }))
        res.json(postsWithComments);
    } catch (err) {
        console.log(err);

        res.status(500).json({
            message: "Something went wrong. Can't get all articles"
        })
    }
}

export const getByTag = async (req, res) => {
    try {
        const tag = req.params.name;
        console.log(tag)
        const posts = await PostModel.find({
            tags: tag
        })
            .populate('user', 'fullName avatarUrl')
            .exec();

        res.json(posts)
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Can't get articles by tag"
        })

    }
}


export const getOne = async (req, res) => {
    try {
        const postId = req.params.id;

        const doc = await PostModel.findOneAndUpdate({
            _id: postId
        }, {
            $inc: { viewsCount: 1 }
        }, {
            returnDocument: 'after'
        }).populate('user', 'fullName avatarUrl');

        const commentsCount = await CommentModel.countDocuments({
            post: postId

        })

        if (!doc) {
            return res.status(404).json({
                message: 'Article not found'
            })
        }



        res.json({
            ...doc.toObject(),
            commentsCount
        });
    } catch (err) {
        console.log(err);

        res.status(500).json({
            message: "Something went wrong. Can't get the articles"
        })
    }
}

export const remove = async (req, res) => {
    try {
        const postId = req.params.id;

        const doc = await PostModel.findOneAndDelete({
            _id: postId
        });

        if (!doc) {
            return res.status(404).json({
                message: 'Article not found'
            })
        }

        res.json({
            success: true
        })
    } catch (err) {
        res.status(500).json({
            message: "Can't remove the article"
        })
    }
}

export const update = async (req, res) => {
    try {
        const postId = req.params.id;

        const doc = await PostModel.findByIdAndUpdate(postId, {
            title: req.body.title,
            text: req.body.text,
            imageUrl: req.body.imageUrl,
            user: req.userId,
            tags: req.body.tags
        });

        res.json({
            success: true
        })
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Can't update the article"
        })
    }
}

// export const getLastTags = async (req, res) => {
//     try {
//         const posts = await PostModel.find().limit(5).exec();
//         const tags = [...new Set(
//             posts.map(obj => obj.tags).flat()
//         )].slice(0);

//         res.json(tags)
//     } catch (err) {
//         console.log(err)
//         res.status(500).json({
//             message: "Smth went wrong. Can't get the articles"
//         })
//     }
// }
export const getLastTags = async (req, res) => {
    try {
        const tags = await PostModel.aggregate([
            {
                $unwind: '$tags'
            },
            {
                $group: {
                    _id: '$tags',
                    count: { $sum: 1 }
                }
            },
            {
                $sort: {
                    count: -1
                }
            },
            {
                $limit: 5
            },
            {
                $project: {
                    _id: 0,
                    name: '$_id',
                    count: 1
                }
            }
        ]);

        res.json(tags);
    } catch (err) {
        console.log(err);

        res.status(500).json({
            message: "Can't get popular tags"
        });
    }
};

export const increaseViews = async (req, res) => {
    try {
        const postId = req.params.id;

        const post = await PostModel.findByIdAndUpdate(
            postId,
            { $inc: { viewsCount: 1 } },
            { new: true }
        );

        if (!post) {
            return res.status(404).json({
                message: 'Article not found'
            })
        }

        res.json({
            viewsCount: post.viewsCount
        })
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Can't show views"
        })
    }
}