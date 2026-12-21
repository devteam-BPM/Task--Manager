import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema(
    {
        postName: {type: String, required: true, trim: true},
        postDate: {type: Date, required: true, validate: {
            validator: function(value) {
            // Post date should be within the period's date range
            if (value && this.parent()) {
            const parent = this.parent();
            return value >= parent.startDate && value <= parent.endDate;
            }
            return true;
            },
            message: 'Post date must be within the period date range'}},
        company: {type: String, required: true, enum: {
            values: ['Hemali', 'BPM', 'Graybrain', 'Graybrainer', 'SKIDS School', 'SKIDS Clinic'],
            message: 'Company must be one of the approved companies'
            }},
        platform: {type: String, required: [true, 'Platform is required'], enum: {
            values: ['Facebook', 'Instagram', 'Twitter', 'LinkedIn'],
            message: 'Platform must be one of the supported platforms'
            }},
        contentPostedBy: {type: String, required: [true, 'Content posted by is required'], enum: ["Pratichi", "Mansi", "Krithika"], default: "Mansi"},
        contentFormat: {type: String, required: [true, 'Content format is required'], enum: {
            values: ['Static', 'Article', 'Carousel', 'Story', 'Reel'],
            message: 'Content format must be one of the supported formats'
            }},
        totalLikes: {type: Number, min: [0, 'Total likes cannot be negative'], default: 0 },
        comments: {type: Number, min: [0, 'Comments cannot be negative'],default: 0 },
        views: {type: Number, min: [0, 'Views cannot be negative'], default: 0 }

    }, 
    {
        timestamps: true,
    }
);

// Main Social Media Data Schema
const SocialMediaDataSchema = new mongoose.Schema(
    {
        month: {type: String, required: [true, 'Month is required'], enum: {
            values: [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
            ],
            message: 'Month must be a valid month name' }
        },
        week: {type: String, required: [true, 'Week is required'], enum: {
            values: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            message: 'Week must be Week 1, Week 2, Week 3, or Week 4' }
        },
        startDate: {type: Date, required: [true, 'Start date is required']
        },
        endDate: {type: Date, required: [true, 'End date is required'], validate: {
            validator: function(value) {
            return value >= this.startDate;
            },
            message: 'End date must be after or equal to start date'}
        },
        posts: {type: [PostSchema], validate: {
            validator: function(posts) {
            return posts && posts.length > 0;
            },
            message: 'At least one post is required'}
        }
    }, 
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

export default mongoose.model("SocialMediaData", SocialMediaDataSchema);