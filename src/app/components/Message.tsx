interface MessageProps {
    message: string;
  }
  
  const Message = ({ message }: MessageProps) => {
    return message ? <p className="message">{message}</p> : null;
  };
  
  export default Message;