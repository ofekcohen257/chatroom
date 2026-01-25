const Message = require('../models/message');
const User = require('../models/user');
const { Op } = require('sequelize');

exports.createMessage = async (req, res) =>
{
    try
    {
        const { content } =req.body;
        if (!content || content.trim() === '') {
            req.flash('error', 'Message content cannot be empty');
            return res.redirect('/chatroom');
        }
        await Message.create({
            content: content.trim(),
            userId: req.session.userId
        });
        res.redirect('/chatroom');
    }
    catch (error) {
        console.error('Error creating message:', error);
        req.flash('error', 'Failed to send message. Please try again.');
        res.redirect('/chatroom');
    }
};

exports.deleteMessage = async (req, res) =>
{
    try
    {
     const id = req.body.id;//using body to get id from form submission
    await Message.destroy({where : {id: id}});
    res.redirect('/chatroom');
    }
    catch (error) {
        console.error('Error deleting message:', error);
        req.flash('error', 'Failed to delete message. Please try again.');
        res.redirect('/chatroom');
    }
}

exports.getMessages = async (req, res) =>
{
    try
    {
        const { q } = req.query;
        let whereClause = {};

        if (q) {
            // If there is a search term, add the "LIKE" filter to our object
            whereClause.content = {[Op.like]: `%${q}%`};
        }
        const messages = await Message.findAll({
            where: whereClause,
            include: [{
                model: User,
                attributes: ['firstName', 'lastName']//Join the User table
            }],
            order:[['createdAt', 'DESC']]
        });
        res.json(messages);
    }
    catch (error)
    {
        res.status(500).json({ error: 'Failed to retrieve messages' });
    }
};

exports.updateMessage = async (req, res) =>
{
    try {
        const { id } = req.params;
        const { content } = req.body;

        if (!content || content.trim() === '')
        {
            return res.status(400).json({
                success: false,
                error: 'Message content cannot be empty' });
        }
        await Message.update(
            { content: content.trim() },
            { where: { id: id } }
        );
        res.json({ success: true });
    }
    catch (error)
    {
        res.status(500).json({success: false, error: 'Failed to update message' });
    }
};
