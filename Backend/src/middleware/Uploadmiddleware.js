import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import { v2 as cloudinary } from 'cloudinary';

const itemStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'peer_deliveries/items',
    allowedFormats: ['jpg', 'png', 'jpeg']
  }
});

const avatarStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'peer_deliveries/avatars',
    allowedFormats: ['jpg', 'png', 'jpeg']
  }
});

export const uploadItemPhoto = multer({ storage: itemStorage });
export const uploadAvatar = multer({ storage: avatarStorage });
export default multer({ storage: itemStorage });
