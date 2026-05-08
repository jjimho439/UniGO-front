import { useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export const useChat = (idViaje, tokenJWT) => {
    const [mensajes, setMensajes] = useState([]);
    const [conectado, setConectado] = useState(false);
    const stompClientRef = useRef(null);
    const API_URL = "http://localhost:8080";

    useEffect(() => {
        if (!idViaje || !tokenJWT) return;

        const cliente = new Client({
            // 1. EL ENDPOINT SE AJUSTA A "/ws" SEGÚN TU WebSocketConfig
            // Asegúrate de cambiar 'http://localhost:8080' por la URL base de tu API real o una variable de entorno
            webSocketFactory: () => new SockJS(API_URL+'/ws'),
            
            // 2. EL JWT SE ENVÍA AQUÍ PARA QUE LO ATRAPE TU JwtChannelInterceptor
            connectHeaders: {
                Authorization: `Bearer ${tokenJWT}`
            },
            
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
        });

        cliente.onConnect = () => {
            setConectado(true);
            
            // 3. SUSCRIPCIÓN (Coincide con registry.enableSimpleBroker("/topic", "/queue"))
            cliente.subscribe(`/topic/viaje/${idViaje}`, (mensajeRecibido) => {
                const nuevoMensaje = JSON.parse(mensajeRecibido.body);
                setMensajes((prevMensajes) => [...prevMensajes, nuevoMensaje]);
            });
        };

        cliente.onStompError = (frame) => {
            console.error('Error de Broker: ', frame.headers['message']);
            console.error('Detalles: ', frame.body);
        };

        cliente.activate();
        stompClientRef.current = cliente;

        return () => {
            if (cliente.connected) {
                cliente.deactivate();
            }
        };
    }, [idViaje, tokenJWT]); 

    const enviarMensaje = (contenido) => {
        if (stompClientRef.current && stompClientRef.current.connected) {
            const mensajeRequest = { contenido: contenido };

            // 4. ENVÍO (Coincide con registry.setApplicationDestinationPrefixes("/app"))
            // Esto llegará a tu controlador @MessageMapping("/chat/viaje/{idViaje}")
            stompClientRef.current.publish({
                destination: `/app/chat/viaje/${idViaje}`,
                body: JSON.stringify(mensajeRequest)
            });
        } else {
            console.warn("No se puede enviar el mensaje, el chat no está conectado.");
        }
    };

    return { mensajes, conectado, enviarMensaje };
};