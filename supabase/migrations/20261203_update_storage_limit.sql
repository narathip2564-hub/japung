-- Update jipoon-share bucket file size limit from 3 MB to 5 MB
UPDATE storage.buckets 
SET file_size_limit = 5242880 
WHERE id = 'jipoon-share';
