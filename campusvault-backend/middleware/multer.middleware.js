import multer from 'multer'
import path from 'path'
import fs from 'fs'

const uploadDir ='./uploads';
if(!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir,{recursive:true})


}

const storage = multer.diskStorage({
    destination: function(req,file,cb){
        cb(null, uploadDir)
    },
    filename: function(req,file,cb){
         const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
           cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    },

});

// file filter

const fileFilter = (req,file,cb) =>{
    const allowedFileTypes = ['.jpg','.jpeg','.png','.pdf','.doc','.docx','.mp4','.zip']
    const ext = path.extname(file.originalname).toLowerCase();

    if(allowedFileTypes.includes(ext)){
        cb(null,true)
    }else{
        cb(new Error('Invalid file type  Allowed: PDFs, DOCs, Images, and Videos'), false)
    }
}

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits:{fileSize: 50*1024*1024}
})

export default upload;