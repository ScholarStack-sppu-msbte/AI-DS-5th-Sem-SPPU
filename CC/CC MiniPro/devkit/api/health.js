
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  res.status(200).json({
    status: 'online',
    service: 'DevKit API',
    message: 'Serverless backend is running.',
    timestamp: new Date().toISOString()
  });
}
