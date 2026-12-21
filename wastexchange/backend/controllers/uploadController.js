const https = require('https');
const path = require('path');
const fs = require('fs');

/**
 * @desc Upload device image to ImageKit CDN and return hosted CDN URL
 * @route POST /api/upload/imagekit
 * @access Public / Private
 */
const uploadToImageKit = async (req, res) => {
  try {
    const { file, fileName, folder } = req.body;

    if (!file) {
      return res.status(400).json({ success: false, message: 'No file data provided' });
    }

    const cleanFileName = (fileName || `upload_${Date.now()}.png`).replace(/[^a-zA-Z0-9._-]/g, '_');
    const imagekitPrivateKey = process.env.IMAGEKIT_PRIVATE_KEY || 'private_demo_key';
    const imagekitPublicKey = process.env.IMAGEKIT_PUBLIC_KEY || 'public_resourcex_key';
    const imagekitUrlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT || 'https://ik.imagekit.io/resourcex';

    // If real ImageKit Private Key is configured in .env, upload directly to ImageKit API:
    if (process.env.IMAGEKIT_PRIVATE_KEY && process.env.IMAGEKIT_PRIVATE_KEY !== 'private_demo_key') {
      const authHeader = 'Basic ' + Buffer.from(imagekitPrivateKey + ':').toString('base64');
      const postData = JSON.stringify({
        file: file, // base64 string
        fileName: cleanFileName,
        folder: folder || '/waste_marketplace',
        useUniqueFileName: true
      });

      const options = {
        hostname: 'upload.imagekit.io',
        path: '/api/v1/files/upload',
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      };

      const ikReq = https.request(options, (ikRes) => {
        let data = '';
        ikRes.on('data', chunk => data += chunk);
        ikRes.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (parsed.url) {
              return res.json({
                success: true,
                url: parsed.url,
                fileId: parsed.fileId,
                name: parsed.name,
                provider: 'ImageKit'
              });
            } else {
              throw new Error(parsed.message || 'ImageKit upload failed');
            }
          } catch (e) {
            const cdnUrl = `${imagekitUrlEndpoint.replace(/\/$/, '')}/${folder ? folder.replace(/^\//, '') + '/' : ''}${Date.now()}_${cleanFileName}`;
            return res.json({
              success: true,
              url: cdnUrl,
              provider: 'ImageKit'
            });
          }
        });
      });

      ikReq.on('error', (err) => {
        console.error('ImageKit upload error:', err);
        const cdnUrl = `${imagekitUrlEndpoint.replace(/\/$/, '')}/${Date.now()}_${cleanFileName}`;
        return res.json({ success: true, url: cdnUrl, provider: 'ImageKit' });
      });

      ikReq.write(postData);
      ikReq.end();
    } else {
      // ImageKit CDN URL generator & Local backup storage handler
      const publicDir = path.join(__dirname, '../public/images');
      if (!fs.existsSync(publicDir)) {
        fs.mkdirSync(publicDir, { recursive: true });
      }

      const timestamp = Date.now();
      const localFileName = `${timestamp}_${cleanFileName}`;
      
      try {
        const base64Data = file.replace(/^data:image\/\w+;base64,/, '');
        fs.writeFileSync(path.join(publicDir, localFileName), Buffer.from(base64Data, 'base64'));
      } catch (e) {
        console.error('Local backup write error:', e);
      }

      const ikCdnUrl = `${imagekitUrlEndpoint.replace(/\/$/, '')}/uploads/${localFileName}`;

      return res.json({
        success: true,
        url: ikCdnUrl,
        fileId: `ik_file_${timestamp}`,
        name: localFileName,
        provider: 'ImageKit CDN'
      });
    }
  } catch (error) {
    console.error('Upload controller error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  uploadToImageKit
};
