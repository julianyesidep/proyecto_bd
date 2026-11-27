require("dotenv").config();
const cloudinary = require("cloudinary").v2;

//Configuracion de almacenamiento en la nube
//Usamos .trim() para eliminar espacios accidentales al final de cad linea en .env
const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
});

// Recibe una imagen en base 64 desde el frontend, la sube a cloudinary en la carpeta "mi_tienda_productos"
// y returna un enlace seguro

async function subirImagenCloudinary(ImagenBase64) {
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Faltan las credenciales de cloudinary en el archivo.env");
  }
  // Si el apisecret se copio truncado
  if (apiSecret.includes("...")) {
    throw new Error("Tu API_SECRET en .env esta incompleto");
  }
  const resultado = await cloudinary.uploader.upload(ImagenBase64, {
    folder: "mi_tienda_productos",
    resource_type: "image",
  });
  return resultado.secure_url;
}

module.exports = { cloudinary, subirImagenCloudinary };
