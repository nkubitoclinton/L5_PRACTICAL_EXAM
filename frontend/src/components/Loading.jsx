const Loading = ({ size = 'md', fullScreen = false, message = 'Loading...' }) => {
  const sizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  const spinner = (
    <div className={`${sizes[size]} border-primary-200 border-t-primary-600 rounded-full animate-spin`}></div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        {spinner}
        {message && <p className="mt-4 text-gray-600 text-sm">{message}</p>}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-8">
      {spinner}
      {message && <span className="ml-3 text-gray-600 text-sm">{message}</span>}
    </div>
  );
};

export default Loading;
