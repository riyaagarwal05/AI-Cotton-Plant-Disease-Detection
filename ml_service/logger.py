import logging
import os
from datetime import datetime
from pythonjsonlogger import jsonlogger

def setup_logger(name, log_file=None):
    """
    Setup logger with both console and file handlers.
    
    Args:
        name: Logger name
        log_file: Optional log file path
    
    Returns:
        Configured logger instance
    """
    
    # Create logs directory if it doesn't exist
    os.makedirs("logs", exist_ok=True)
    
    logger = logging.getLogger(name)
    logger.setLevel(logging.DEBUG)
    
    # Console handler with JSON format
    console_handler = logging.StreamHandler()
    console_handler.setLevel(logging.INFO)
    
    # File handler with JSON format for all logs
    if log_file is None:
        log_file = f"logs/ml_service_{datetime.now().strftime('%Y%m%d')}.log"
    
    file_handler = logging.FileHandler(log_file)
    file_handler.setLevel(logging.DEBUG)
    
    # Error file handler
    error_file_handler = logging.FileHandler("logs/ml_service_error.log")
    error_file_handler.setLevel(logging.ERROR)
    
    # JSON formatter
    json_formatter = jsonlogger.JsonFormatter()
    
    # Standard formatter for console
    formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    
    console_handler.setFormatter(formatter)
    file_handler.setFormatter(json_formatter)
    error_file_handler.setFormatter(json_formatter)
    
    # Add handlers to logger
    if not logger.handlers:
        logger.addHandler(console_handler)
        logger.addHandler(file_handler)
        logger.addHandler(error_file_handler)
    
    return logger
