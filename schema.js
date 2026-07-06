const Joi = require('joi');

module.exports.listingSchema = Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        location: Joi.string().required(),
        petType: Joi.string().required(),
        price: Joi.number().required().min(0),
        breed: Joi.string().allow("", null),
        age: Joi.string().allow("", null)
});

module.exports.reviewSchema = Joi.object({
        review: Joi.object({
                rating: Joi.number().required().min(1).max(5),
                comment: Joi.string().required()
        }).required()
});