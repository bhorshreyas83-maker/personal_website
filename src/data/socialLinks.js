export const socialLinks = {
  whatsapp: {
    phoneNumber: '919699376607',
    message: 'Hello Shreyas, I visited your portfolio website and would like to connect with you.',
  },
  email: 'bhorshreyas83@gmail.com',
  phone: '+91 9699376607',
  location: 'Sangamner, Maharashtra, India',
  github: 'https://github.com/bhorshreyas83-maker',
  linkedin: 'https://www.linkedin.com/in/shreyas-bhor-61354a379',
  // Replace with your exact Instagram profile URL (e.g., https://www.instagram.com/your_username)
  instagram: 'https://www.instagram.com/',
};

export const getWhatsAppLink = () => {
  const { phoneNumber, message } = socialLinks.whatsapp;
  return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
};
