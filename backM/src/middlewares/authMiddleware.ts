import { Request, Response, NextFunction } from "express";
import * as jwt from 'jsonwebtoken';


//Middleware para validar Token
const verificarToken = (req: Request, res:Response, next: NextFunction) => {
    //Obtenemos la autorización (Headers)
    const authorization = req.get('authorization');
    let token = '';

    //Definimos el Token
    if(authorization && authorization.toLowerCase(). startsWith('bearer')){
        token = authorization.substring(7);
    }

    if(!token){
        return res.status(401).json({ error: 'Token no proporcionado o  es inválido' });
    }

    //Decodificamos el Token obtenido de la 'authorization'
    try {
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string);
        console.log(decodedToken);
        (req as any).user = decodedToken; // Asigno el Payload al req.user
        next();
    } catch(error) {
        return res.status(401).json({ error: 'Token inválido o ha expirado' })
    }
}

export default verificarToken;