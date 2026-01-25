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

exports.deleteMessage = async (req, res) => {
    try {
        // Try to find the ID in all possible places Noam might have put it
        const id = req.body.messageId || req.body.id || req.params.id;

        if (!id) {
            req.flash('error', 'No message ID provided');
            return res.redirect('/chatroom');
        }

        const deleted = await Message.destroy({ where: { id: id } });

        if (deleted) {
            req.flash('success', 'Message deleted successfully');
        } else {
            req.flash('error', 'Message not found');
        }

        res.redirect('/chatroom');
    } catch (err) {
        console.error("Delete Error:", err);
        req.flash('error', 'Could not delete message');
        res.redirect('/chatroom');
    }
};

exports.getMessages = async (req, res) =>
{
    try
    {
        const { q, lastUpdate } = req.query;
        let whereClause = {};

        if (q) {
            // If there is a search term, add the "LIKE" filter to our object
            whereClause.content = {[Op.like]: `%${q}%`};
        } else if (lastUpdate) {
            whereClause.updatedAt = {
                [Op.gt]: new Date(lastUpdate)
            };
        }

        const messages = await Message.findAll({
            where: whereClause,
            include: [{
                model: User,
                attributes: ['firstName', 'lastName']//Join the User table
            }],
            order:[['createdAt', 'DESC']]
        });

        const timestamp = new Date().toISOString();


        if (lastUpdate && messages.length === 0) {
            return res.json({
                hasUpdates: false,
                timestamp
            });
        }

        res.json({
            messages,
            timestamp,
            hasUpdates: true
        });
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
