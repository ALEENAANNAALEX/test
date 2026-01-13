const express = require('express');
const cors = require('cors');
const multer = require('multer');
const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve static assets (the tshirt)
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// Setup Multer for file uploads
const upload = multer({ dest: 'uploads/' });

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

app.post('/api/generate-try-on', upload.fields([{ name: 'image' }, { name: 'mask' }]), async (req, res) => {
    let imagePath = null;
    let maskPath = null;
    
    try {
        const files = req.files;
        if (!files.image || !files.mask) {
            return res.status(400).json({ error: 'Image and mask are required.' });
        }

        imagePath = files.image[0].path;
        maskPath = files.mask[0].path;

        console.log('Received generation request...');

        const response = await openai.images.edit({
            image: fs.createReadStream(imagePath),
            mask: fs.createReadStream(maskPath),
            prompt: "A person wearing a black t-shirt with a white circular logo that says 'SUPPORT SMALL BUSINESS' on the chest. High quality, photorealistic, correct lighting and shadows.",
            n: 1,
            size: "1024x1024",
        });

        console.log('OpenAI Response:', response);

        // Cleanup temp files
        if (imagePath && fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }
        if (maskPath && fs.existsSync(maskPath)) {
            fs.unlinkSync(maskPath);
        }

        res.json({ url: response.data[0].url });

    } catch (error) {
        console.error('Error generating image:', error);
        
        // Cleanup temp files even on error
        try {
            if (imagePath && fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
            if (maskPath && fs.existsSync(maskPath)) {
                fs.unlinkSync(maskPath);
            }
        } catch (cleanupError) {
            console.error('Error cleaning up files:', cleanupError);
        }
        
        const errorMessage = error.response?.data?.error?.message || error.message || 'Something went wrong.';
        res.status(500).json({ error: errorMessage });
    }
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
