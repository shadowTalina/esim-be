const { AppError } = require('../middleware/errorHandler.js');
const { ContactService } = require('../services/contactService.js');
const { createContactSchema, updateContactSchema } = require('../validations/contactValidation.js');

// Create contact form submission
const createContact = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = createContactSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { reason, subject, contactNumber, message } = req.body;
    const userId = req.user.id;

    // Create contact
    const contact = await ContactService.create({
      user: userId,
      reason,
      subject,
      contactNumber,
      message,
    });

    if (!contact) {
      return next(new AppError('Failed to create contact form', 500));
    }

    // Populate user details
    const populatedContact = await ContactService.findById(contact._id);

    res.status(201).json({
      status: 'success',
      data: {
        contact: populatedContact,
      },
      message: 'Contact form submitted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Get all contacts (admin only)
const getAllContacts = async (req, res, next) => {
  try {
    const { status, reason } = req.query;
    
    // Build query
    const query = {};
    if (status) query.status = status;
    if (reason) query.reason = reason;

    // Get all contacts
    const contacts = await ContactService.getAll(query);

    // Get stats
    const stats = await ContactService.getStats();

    res.status(200).json({
      status: 'success',
      data: {
        contacts,
        total: contacts.length,
        stats,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get user's contacts
const getUserContacts = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const contacts = await ContactService.findByUser(userId);

    res.status(200).json({
      status: 'success',
      data: {
        contacts,
        total: contacts.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get single contact by ID
const getContactById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const contact = await ContactService.findById(id);
    
    if (!contact) {
      return next(new AppError('Contact not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        contact,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update contact status (admin only)
const updateContact = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = updateContactSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { id } = req.params;
    const updateData = req.body;

    const contact = await ContactService.update(id, updateData);
    
    if (!contact) {
      return next(new AppError('Contact not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        contact,
      },
      message: 'Contact updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Delete contact (admin only)
const deleteContact = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const contact = await ContactService.delete(id);
    
    if (!contact) {
      return next(new AppError('Contact not found', 404));
    }

    res.status(200).json({
      status: 'success',
      message: 'Contact deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createContact,
  getAllContacts,
  getUserContacts,
  getContactById,
  updateContact,
  deleteContact,
};
