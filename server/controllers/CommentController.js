import CommentModel from '../models/Comment.js'

export const create = async (req, res) => {
    const text = req.body.text?.trim();
    if (!text) {
        return res.status(400).json({
            message: 'Comment text is required'
        })
    }
    try {
        const doc = new CommentModel({
            text,
            user: req.userId,
            post: req.params.id
        })

        const comment = await doc.save();
        const populatedComment = await CommentModel
            .findById(comment._id)
            .populate('user', 'fullName avatarUrl')

        res.json(populatedComment);
    } catch (err) {
        console.log(err);

        res.status(500).json({
            message: 'Failed to create comment'
        })
    }
}


export const getByPost = async (req, res) => {
    try {
        const postId = req.params.id;

        const comments = await CommentModel.find({
            post: postId
        })
            .populate('user', 'fullName avatarUrl')
            .exec()



        res.json(comments)
    } catch (err) {
        console.log(err);

        res.status(500).json({
            message: 'Failed to get comment'
        })
    }
}

export const getAll = async (req, res) => {
    try {
        const comments = await CommentModel.find()
            .sort({ createdAt: -1 })
            .populate('user', 'fullName avatarUrl')
            .populate('post', 'title')
            .exec();

        const uniqueComments = [];
        const seenUsers = new Set();

        for (const comment of comments) {
            const userId = comment.user?._id?.toString();

            if (!userId || seenUsers.has(userId)) {
                continue;
            }

            seenUsers.add(userId);
            uniqueComments.push(comment);

            if (uniqueComments.length === 5) {
                break;
            }
        }

        res.json(uniqueComments);

    } catch (err) {
        console.log(err);

        res.status(500).json({
            message: 'Failed to get comments'
        });
    }
}