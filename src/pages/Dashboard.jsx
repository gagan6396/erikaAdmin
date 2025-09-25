import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';

function FileUpload() {
  const { register, handleSubmit, reset } = useForm();
  const [images, setImages] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingImages, setDeletingImages] = useState(new Set());

  const deleteHandler = async (image) => {
    console.log(image);
    setDeletingImages(prev => new Set([...prev, image]));
    
    try {
      const res = await axios.delete('/api/v1/admin/deleteurl', {
        data: {
          url: image
        }
      });
      setImages(prev => prev.filter(img => img !== image));
      console.log(res);
    } catch (error) {
      console.error('Error deleting image:', error);
    } finally {
      setDeletingImages(prev => {
        const newSet = new Set(prev);
        newSet.delete(image);
        return newSet;
      });
    }
  }

  useEffect(() => {
    getdata();
  }, []);

  async function getdata() {
    const res = await axios.get('/api/v1/admin/getbanners');
    console.log("Fetched:", res.data.data);
    setImages(res.data.data); // use the array directly
  }

  const onSubmit = async (data) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      for (let i = 0; i < data.file.length; i++) {
        formData.append("banner", data.file[i]);
      }

      const res = await axios.post('/api/v1/admin/uploadbanner', formData, {
        headers: {
          "Content-Type": 'multipart/form-data'
        }
      });

      reset();
      await getdata();
    } catch (error) {
      console.error('Error uploading files:', error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col items-center gap-4 p-4 border border-gray-300 rounded-lg w-fit mx-auto mt-10"
      >
        <input
          type="file"
          multiple
          {...register('file')}
          className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-500 file:text-white hover:file:bg-blue-600"
          disabled={isUploading}
        />
        <button
          type="submit"
          disabled={isUploading}
          className={`px-4 py-2 rounded text-white flex items-center gap-2 ${
            isUploading 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-green-500 hover:bg-green-600'
          }`}
        >
          {isUploading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Uploading...
            </>
          ) : (
            'Upload'
          )}
        </button>
      </form>

      <div className="flex flex-wrap gap-6 justify-center mt-8">
        {images.length > 0 ? (
          images.map((image, index) => (
            <div key={index} className="w-80 border rounded-lg shadow overflow-hidden">
              <figure className="h-48 overflow-hidden">
                <img
                  src={image}
                  alt={`Uploaded ${index}`}
                  className="w-full h-full object-cover"
                />
              </figure>
              <div className="p-4 flex ">
                <h2 className="font-bold text-lg mb-2">Uploaded Image</h2>
                <p className="text-sm text-gray-600">This image was uploaded successfully.</p>
              </div>
              <button 
                className={`w-full p-3 text-white hover:scale-110 flex items-center justify-center gap-2 ${
                  deletingImages.has(image) 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-red-400 hover:bg-red-500'
                }`} 
                onClick={() => deleteHandler(image)}
                disabled={deletingImages.has(image)}
              >
                {deletingImages.has(image) ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Deleting...
                  </>
                ) : (
                  'Delete'
                )}
              </button>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No images uploaded yet.</p>
        )}
      </div>
    </div>
  );
}

export default FileUpload;
