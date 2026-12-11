
import logging
import os

from logging.handlers import RotatingFileHandler


def setup_logging():

    # Create logs directory in the project root.
    project_root = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "../../../..")
    )

    log_directory = os.path.join(
        project_root,
        "logs"
    )

    os.makedirs(
        log_directory,
        exist_ok=True
    )

    log_file = os.path.join(
        log_directory,
        "fintrack.log"
    )

    # Common logging format.
    log_format = (
        "%(asctime)s | "
        "%(levelname)s | "
        "%(name)s | "
        "%(message)s"
    )

    formatter = logging.Formatter(
        log_format,
        datefmt="%Y-%m-%d %H:%M:%S"
    )

    # Console logging.
    console_handler = logging.StreamHandler()

    console_handler.setLevel(logging.INFO)
    console_handler.setFormatter(formatter)

    # File logging with automatic rotation.
    file_handler = RotatingFileHandler(
        filename=log_file,
        maxBytes=5 * 1024 * 1024,
        backupCount=5,
        encoding="utf-8"
    )

    file_handler.setLevel(logging.INFO)
    file_handler.setFormatter(formatter)

    # Configure root logger.
    logging.basicConfig(
        level=logging.INFO,
        handlers=[
            console_handler,
            file_handler
        ],
        force=True
    )

    logging.getLogger("fintrack").info(
        "FinTrack AI logging system initialized."
    )
